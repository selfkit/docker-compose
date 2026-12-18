// Offline protocol simulation. No credentials or network transport are used.
const dockMockStream = (() => {
  function decode(protocol, onText) {
    const utf8 = new TextDecoder("utf-8", { fatal: true })
    let buffer = "", stopped = false, complete = false
    function consume(event) {
      const data = event.split(/\r?\n/).filter(line => line.startsWith("data:"))
        .map(line => line.slice(5).replace(/^ /, "")).join("\n")
      if (!data) return
      if (protocol === "openai" && data === "[DONE]") { complete = stopped; return }
      const message = JSON.parse(data)
      if (message.error || message.type === "error") throw new Error("流式响应错误")
      if (protocol === "claude") {
        if (message.type === "content_block_delta" && message.delta?.type === "text_delta") onText(message.delta.text)
        if (message.type === "message_delta") stopped = message.delta?.stop_reason === "end_turn"
        if (message.type === "message_stop") complete = stopped
      } else {
        const choice = message.choices?.[0]
        if (choice?.delta?.content) onText(choice.delta.content)
        if (choice?.finish_reason) stopped = choice.finish_reason === "stop"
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
    return { push, finish() { return !utf8.decode() && !buffer && complete } }
  }

  function frames(protocol, value) {
    const chunks = Array.from(value).join("").match(/[\s\S]{1,6}/gu) ?? []
    const event = message => "data: " + JSON.stringify(message) + "\r\n\r\n"
    if (protocol === "claude") {
      return chunks.map(text => event({type:"content_block_delta",delta:{type:"text_delta",text}})).join("") +
        event({type:"message_delta",delta:{stop_reason:"end_turn"}}) + event({type:"message_stop"})
    }
    return chunks.map(content => event({choices:[{delta:{content}}]})).join("") +
      event({choices:[{finish_reason:"stop"}]}) + "data: [DONE]\r\n\r\n"
  }

  function run(protocol, value, handlers) {
    const bytes = new TextEncoder().encode(frames(protocol, value))
    const parser = decode(protocol, handlers.text)
    let offset = 0
    const cancel = () => clearInterval(id)
    const id = setInterval(() => {
      parser.push(bytes.subarray(offset, offset + 130))
      offset += 130
      if (offset >= bytes.length) {
        cancel()
        if (parser.finish()) handlers.done()
      }
    }, 35)
    return cancel
  }
  return { decode, frames, run }
})()
