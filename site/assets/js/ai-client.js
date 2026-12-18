const aiClient = (() => {
  function decode(protocol, onText) {
    const utf8 = new TextDecoder("utf-8", { fatal: true })
    let buffer = "", complete = false
    function consume(event) {
      const data = event.split(/\r?\n/).filter(line => line.startsWith("data:"))
        .map(line => line.slice(5).replace(/^ /, "")).join("\n")
      if (!data) return
      if (protocol === "openai" && data === "[DONE]") { complete = true; return }
      const message = JSON.parse(data)
      if (message.error || message.type === "error") throw new Error(message.error?.message || "流式响应错误")
      if (protocol === "claude") {
        if (message.type === "content_block_delta" && message.delta?.type === "text_delta") onText(message.delta.text)
        if (message.type === "message_delta") checkFinish(message.delta?.stop_reason)
        if (message.type === "message_stop") complete = true
      } else {
        const choice = message.choices?.[0]
        if (choice?.delta?.refusal) onText(choice.delta.refusal)
        if (choice?.delta?.content) onText(choice.delta.content)
        if (choice?.finish_reason) checkFinish(choice.finish_reason)
      }
    }
    function push(bytes) {
      buffer += utf8.decode(bytes, { stream: true })
      let split
      while ((split = /\r?\n\r?\n/.exec(buffer))) {
        consume(buffer.slice(0, split.index))
        buffer = buffer.slice(split.index + split[0].length)
      }
    }
    return { push, get complete(){return complete}, finish() {
      buffer += utf8.decode()
      if(buffer.trim()) consume(buffer)
      return complete
    } }
  }

  function checkFinish(reason) {
    if (reason === 'length' || reason === 'max_tokens') throw Error('已达到输出上限，回复不完整')
    if (reason === 'content_filter') throw Error('服务商拦截了回复')
    if (reason === 'tool_calls' || reason === 'tool_use') throw Error('当前仅支持文本对话')
  }

  function endpoint(protocol, value) {
    const url = new URL(value)
    const local = ['localhost','127.0.0.1'].includes(url.hostname)
    if (url.protocol !== 'https:' && !(local && url.protocol === 'http:'))
      throw Error('请使用 HTTPS，只有本机服务可使用 HTTP')
    if (url.username || url.password || url.hash || url.search)
      throw Error('地址不能包含账号、密码、查询参数或片段')
    if (protocol === 'openai') {
      const path = url.pathname.replace(/\/+$/, '')
      url.pathname = !path ? '/v1/chat/completions' :
        path.endsWith('/chat/completions') ? path : path + '/chat/completions'
    }
    return url.href
  }

  async function request(config, messages, onText, signal) {
    const {protocol, model, key, url} = config
    const headers = {'Content-Type':'application/json', Accept:'text/event-stream, application/json'}
    const body = {model, messages, stream:true}
    if (protocol === 'claude') {
      headers['x-api-key'] = key
      headers['anthropic-version'] = '2023-06-01'
      headers['anthropic-dangerous-direct-browser-access'] = 'true'
      body.max_tokens = 4096
    } else headers.Authorization = 'Bearer ' + key

    const response = await fetch(endpoint(protocol,url), {
      method:'POST', headers, body:JSON.stringify(body), signal,
      credentials:'omit', redirect:'error', referrerPolicy:'no-referrer'
    }).catch(error => {
      if (signal.aborted) throw error
      throw Error('连接失败，请检查接口地址、网络及服务商的跨域授权（CORS）', {cause:error})
    })
    if (!response.ok) {
      const detail = await response.text()
      let message
      try { message = JSON.parse(detail).error?.message } catch { message = response.statusText }
      throw Error('HTTP ' + response.status + ' ' + (message || response.statusText))
    }
    let received = false
    function append(text) {
      if (typeof text !== 'string') throw Error('服务返回了不支持的消息格式')
      if (text.trim()) received = true
      onText(text)
    }
    if (response.headers.get('content-type')?.includes('application/json')) {
      const result = await response.json()
      if (result.error) throw Error(result.error.message || '服务返回错误')
      const choice = result.choices?.[0]
      if (protocol === 'claude') {
        for (const part of result.content) if (part.type === 'text') append(part.text)
      } else append(choice?.message?.content ?? choice?.message?.refusal)
      checkFinish(choice?.finish_reason ?? result.stop_reason)
    } else {
      const parser = decode(protocol, append)
      const reader = response.body.getReader()
      try {
        while (!parser.complete) {
          const {done,value} = await reader.read()
          if (done) break
          parser.push(value)
        }
        if (!parser.finish()) throw Error('响应流意外中断，回复不完整')
      } finally { await reader.cancel() }
    }
    if (!received) throw Error('模型没有返回文本，请检查模型与协议')
  }
  return {decode, endpoint, request}
})()
