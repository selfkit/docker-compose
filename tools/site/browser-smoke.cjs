/* Local browser smoke test against an already-built Jekyll directory.
 * Node 20: node --experimental-websocket tools/site/browser-smoke.cjs OUT [BASEURL]
 * Set CHROME_BIN to choose an installed Chrome/Chromium. API requests use the loopback fixture only.
 */
const assert = require("node:assert/strict");
const {spawn} = require("node:child_process");
const {once} = require("node:events");
const {createServer} = require("node:http");
const {readFile, mkdtemp, rm} = require("node:fs/promises");
const {tmpdir} = require("node:os");
const {join, resolve, extname, sep} = require("node:path");

const out = resolve(process.argv[2] || "site/_site");
const base = process.argv[3] || "";
const chrome = process.env.CHROME_BIN ||
  (process.platform === "darwin" ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" : "chromium");
const pause = ms => new Promise(r => setTimeout(r,ms));
async function until(fn, message) {
  for(let i=0;i<220;i++) {
    const result=await fn();
    if(result) return result;
    await pause(50);
  }
  throw new Error(message);
}
const mime = {".svg":"image/svg+xml",".html":"text/html; charset=utf-8",".css":"text/css",".js":"text/javascript; charset=utf-8"};

async function main() {
  const profile=await mkdtemp(join(tmpdir(),"dock-chrome-"));
  const calls=[];
  const server=createServer(async (req,res) => {
    try {
      const path=new URL(req.url,"http://localhost").pathname;
      if(!path.startsWith(base+"/")) throw Error("Base URL");
      if(path===base+"/v1/chat/completions"){
        let data="";
        for await(const chunk of req)data+=chunk;
        const body=JSON.parse(data);
        calls.push({...body,auth:req.headers.authorization});
        if(body.model!=="test-model"||req.headers.authorization!=="Bearer local-test"){
          res.writeHead(401,{"Content-Type":"application/json"}).end(JSON.stringify({error:{message:"invalid key"}}));
          return;
        }
        const q=body.messages.at(-1).content;
        if(q.startsWith("普通回复")){
          res.writeHead(200,{"Content-Type":"application/json"}).end(JSON.stringify({choices:[{message:{content:"下一轮"}}]}));
          return;
        }
        const sse=text=>"data: "+JSON.stringify({choices:[{delta:{content:text}}]})+"\r\n\r\n";
        res.writeHead(200,{"Content-Type":"text/event-stream"});
        res.write(sse("收到"));
        if(q.startsWith("等待停止"))return;
        res.end(sse("\n\n## 小结\n\n- **重点**\n\n|列|值|\n|---|---|\n|a|b|\n\n```yaml\nservices: {}\n```\n<img src=x>")+"data: [DONE]\n\n");
        return;
      }
      const file=resolve(out,"."+path.slice(base.length)+(path.endsWith("/")?"index.html":""));
      if(!file.startsWith(out+sep) || !mime[extname(file)]) throw Error("Path");
      const body=await readFile(file);
      res.writeHead(200,{"Content-Type":mime[extname(file)]}).end(body);
    } catch { res.writeHead(404).end(); }
  });
  let child, ws, chromeError = "";
  try {
    server.listen(0,"127.0.0.1");
    await once(server,"listening");
    const origin="http://127.0.0.1:"+server.address().port;
    child=spawn(chrome,["--headless","--no-first-run","--disable-background-networking","--disable-extensions","--disable-gpu","--disable-crash-reporter","--remote-debugging-port=0","--user-data-dir="+profile,"about:blank"],{stdio:["ignore","ignore","pipe"]});
    child.on("error", err => console.error(err.message));
    child.stderr.on("data", chunk => { chromeError = (chromeError+chunk).slice(-2000); });
    const {webSocketDebuggerUrl}=await until(async ()=>{
      try {
        const [port]=String(await readFile(join(profile,"DevToolsActivePort"))).split("\n");
        return (await (await fetch("http://127.0.0.1:"+port+"/json/list")).json()).find(t=>t.type==="page");
      } catch { return null; }
    },"Chrome did not start").catch(error=>{ throw Error(error.message+"\n"+chromeError); });
    ws=new WebSocket(webSocketDebuggerUrl);
    await once(ws,"open");
    const requests=[], pending=new Map();
    let serial=0;
    ws.addEventListener("message", ({data})=>{
      const msg=JSON.parse(data);
      if(msg.method==="Network.requestWillBeSent") requests.push(msg.params.request.url);
      const task=pending.get(msg.id);
      if(task) { pending.delete(msg.id); msg.error?task.reject(Error(msg.error.message)):task.resolve(msg.result); }
    });
    const send=(method,params={})=>new Promise((resolve,reject)=>{
      const id=++serial; pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));
    });
    const run=async expression=>{
      const result=await send("Runtime.evaluate",{expression,returnByValue:true});
      if(result.exceptionDetails) throw Error(result.exceptionDetails.exception.description);
      return result.result.value;
    };
    const dims=(width,height,mobile)=>send("Emulation.setDeviceMetricsOverride",{width,height,mobile,deviceScaleFactor:1});
    await send("Network.enable");
    await dims(1440,900,false);
    await send("Page.navigate",{url:origin+base+"/"});
    await until(()=>run("document.querySelector('h1')?.textContent === 'Redis'"),"Desktop UI did not render");
    assert.equal(await run("document.querySelector('.purpose .leaf.on').innerText.includes('内存缓存')"),true);
    assert.equal(await run("document.querySelector('.variants [aria-pressed=true]').textContent"),"单机版");
    assert.equal(await run("document.querySelector('.facts').innerText.includes('redis:6.2.6')"),true);
    await run("document.querySelector('.variants button:last-child').click()");
    assert.equal(await run("name(id)==='docker-compose-redis-cluster.yml' && refs[0]===id && entries[id].services.length===3 && location.hash.includes('redis-cluster')"),true);
    assert.equal(await run("document.querySelector('.purpose .leaf.on>small').textContent"),"2");
    await run("document.querySelector('.variants button:first-child').click()");
    assert.equal(await run("document.styleSheets.length"),1);
    await until(()=>run("document.querySelector('.brand img').naturalWidth > 0"),"Docker icon did not load");
    assert.equal(await run("document.querySelector('.brand').textContent"),"Compose Hub");
    assert.equal(await run("entries.length > 100 && document.querySelectorAll('#nav [data-kind]').length===3"),true);
    for(const kind of ['Dockerfile','KnowledgeBase','DockerCompose']){
      await run(`document.querySelector('#nav [data-kind="${kind}"]').click()`);
      assert.equal(await run("document.querySelector('#nav [aria-current]').dataset.kind"),kind);
      if(kind!=='KnowledgeBase'){
        assert.equal(await run("document.querySelectorAll('.purpose .leaf').length"),await run(`new Set(entries.filter(d=>d.kind==='${kind}').map(folderOf)).size`));
        if(kind==='Dockerfile'){
          await run("go(byPath.get('Dockerfile/Centos7+java+nginx/Dockerfile'))");
          assert.equal(await run("document.querySelector('.facts').innerText.includes('centos:7.6.1810')"),true);
          assert.equal(await run("document.querySelector('h1').textContent"),'Java 8 + OpenResty');
        }
        await run("document.querySelector('.browse button:last-child').click()");
        assert.equal(await run("document.querySelector('.tree .leaf.on').title===entries[id].path"),true);
      }
      assert.equal(await run("document.querySelectorAll('#side .leaf').length"),await run(`entries.filter(d=>d.kind==='${kind}').length`));
      if(kind==='Dockerfile')await run("document.querySelector('.browse button:first-child').click()");
      if(kind==='KnowledgeBase'){
        assert.equal(await run("document.querySelector('.browse')"),null);
        assert.equal(await run("entries[id].path === manualHome && !!$('view').querySelector('.markdown table')"),true);
        const broken=await run(`Object.keys(docs).filter(p=>p.startsWith(manualRoot)).flatMap(p=>{
          const doc=new DOMParser().parseFromString(docs[p].html,'text/html')
          return [...doc.querySelectorAll('[data-doc]')].flatMap(a=>{
            const target=decodeURIComponent(new URL(a.dataset.doc,location.origin+'/'+p).pathname.slice(1))
            return byPath.has(target)||docs[target]?[]:[[p,target]]
          })
        })`);
        assert.deepEqual(broken,[]);
        await run("document.querySelector('[data-doc$=\"容器外网不通.md\"]').click()");
        assert.equal(await run("$('view').innerText.includes('根因未解决')"),true);
        await run("document.querySelector('[data-doc*=\"14-解决Docker\"]').click()");
        assert.equal(await run("entries[id].path.startsWith('KnowledgeBase/Docker/') && document.querySelector('#side .leaf.on').getBoundingClientRect().height>0"),true);
        assert.equal(await run("$('view').querySelector('.note button').click();entries[id].path===manualHome"),true);
      }
    }
    await run("document.querySelector('#side [aria-label=全部折叠]').click()");
    assert.equal(await run("document.querySelector('#side details[open]')"),null);
    for(const service of ["teamcity","mysql"]){
      const folder = `document.querySelector('#side details[data-group="DockerCompose/${service}/"]')`;
      await run(`${folder}.querySelector('summary').click()`);
      assert.equal(await run(`${folder}.open`),true);
      await run(`${folder}.querySelector('.children .leaf').click()`);
      assert.equal(await run("entries[id].path"),`DockerCompose/${service}/docker-compose-${service}.yml`);
      assert.equal(await run(`${folder}.querySelector('.leaf.on').textContent`),service+".yml");
    }
    assert.equal(await run("entries[id].title"),"MySQL");
    await run("document.querySelector('.configuration .tools button').click(); $('editing').value='unsaved'; document.querySelector('.browse button:first-child').click()");
    assert.equal(await run("id===byPath.get('DockerCompose/mysql/docker-compose-mysql.yml') && $('editing').value==='unsaved' && document.querySelector('.purpose .leaf.on').innerText.includes('MySQL')"),true);
    await run("searchBox(); $('query').value='流程自动化'; results(); $('hits').children[0].click()");
    assert.equal(await run("entries[id].title==='Node-RED' && document.querySelector('.facts').textContent.includes('1880:1880')"),true);
    assert.equal(await run("showTab(1); !document.querySelector('.markdown').innerText.includes('category:')"),true);
    await run("go(redis)");
    assert.equal(await run("showTab(1); $('view').innerText.includes('docker-compose-redis.yml') && !$('view').innerText.includes('docker-compose-redis-cluster.yml')"), true);
    assert.equal(await run("body(redis).includes('redis:6.2.6') && !body(redis).includes('redis:7-alpine')"),true);
    assert.equal(await run("showTab(3); $('preview').innerText.includes('conf/redis.conf') && !$('view').innerText.includes('node1')"),true);
    assert.equal(await run("go(byPath.get('DockerCompose/redis/docker-compose-redis-cluster.yml'),3); document.querySelectorAll('.attachments .leaf small').length"),3);
    assert.equal(await run("previewFile(entries[id].files.findIndex(f=>f.path.includes('node3/conf'))); $('preview').innerText.includes('6002')"),true);
    assert.equal(await run("go(byPath.get('Dockerfile/sentinel-dashboard/nacos/Dockerfile'),1); !!document.querySelector('.markdown pre') && !availableTabs().has(3)"),true);
    assert.equal(await run("go(byPath.get('DockerCompose/nginx/docker-compose-nginxui.yml'),2); $('view').innerText.includes('/sbin/init') && !$('view').innerText.includes('invalid PID')"),true);
    assert.equal(await run("go(byPath.get('DockerCompose/nginx/docker-compose-certd.yml')); !availableTabs().has(2)"),true);
    assert.equal(await run("go(byPath.get('DockerCompose/mysql/docker-compose-mysql.yml'),1); !!document.querySelector('.markdown table')"),true);
    await run("document.querySelector('#searchBtn').click(); $('query').value='repomd.xml'; $('query').dispatchEvent(new Event('input'))");
    assert.equal(await run("['实战手册','原始笔记'].every(label=>$('hits').innerText.includes('· '+label))"),true);
    await run("$('hits').children[hits.findIndex(h=>h.path.endsWith('/CentOS 环境安装与卸载.md'))].click()");
    assert.equal(await run("document.querySelector('h1').textContent"),"CentOS 环境安装与卸载");
    assert.equal(await run("document.querySelector('mark')?.textContent"),"repomd.xml");
    await run("go(redis); [...document.querySelectorAll('.tools button')].find(b=>b.textContent.includes('编辑')).click(); $('editing').value=$('editing').value.replace('6378','6381'); $('editing').dispatchEvent(new Event('input')); document.querySelector('.tools button').click(); [...document.querySelectorAll('.status button')].find(b=>b.textContent==='对比原文').click()");
    assert.equal(await run("document.querySelector('.plus').textContent.includes('6381')"),true);
    await run("document.querySelector('[title=收藏]').click(); openWorkbench(); $('question').value='帮我解释'; $('send').click()");
    assert.equal(await run("m.open && m.innerText.includes('请先配置') && !job"),true);
    assert.equal(calls.length,0);
    const setup={version:1,protocol:'openai',model:'test-model',url:origin+base+'/v1',key:'local-test'};
    await run(`importConfig({files:[new File([${JSON.stringify(JSON.stringify(setup))}],'backup.json')]});void 0`);
    await until(()=>run("$('key').value==='local-test'"),"Import failed");
    assert.equal(calls.length,0);
    assert.equal(await run("!config && !$('withKey').checked"),true);
    await send("Page.setDownloadBehavior",{behavior:"allow",downloadPath:profile});
    async function backup(name){
      const file=join(profile,name);
      await until(async()=>{try{return (await readFile(file)).length>0}catch{return false}},"Backup missing");
      return JSON.parse(await readFile(file,"utf8"));
    }
    await run("exportConfig()");
    const safe=await backup("compose-hub-openai.json");
    assert.deepEqual(safe,{version:1,protocol:'openai',model:setup.model,url:setup.url});
    await run("$('withKey').checked=true;exportConfig()");
    const saved=await backup("compose-hub-openai-private.json");
    assert.deepEqual(saved,setup);
    await run(`$('key').value='';importConfig({files:[new File([${JSON.stringify(JSON.stringify(saved))}],'restored.json')]});void 0`);
    await until(()=>run("$('key').value==='local-test' && !$('withKey').checked"),"Backup restore failed");
    await run("$('test').click()");
    await until(()=>run("$('result').textContent.includes('连接成功')"),"Connection test failed");
    assert.deepEqual(calls[0].messages,[{role:"user",content:"仅回复 OK"}]);
    await run("$('remember').checked=true;$('apiForm').requestSubmit()");
    assert.equal(await run("$('question').value"),"帮我解释");
    await run("$('send').click()");
    await until(()=>run("chat.at(-1)?.done"),"Streaming chat failed");
    assert.equal(calls[1].stream,true);
    assert.match(calls[1].messages[0].content,/6381/);
    assert.equal(await run("answerBlocks.get(chat[0])[0]==='services: {}\\n' && !document.querySelector('.answer img')"),true);
    assert.equal(await run("['h2','li strong','table td','pre .hljs-attr'].every(sel=>document.querySelector('.answer '+sel))"),true);
    await run("refs=[];$('question').value='普通回复';send()");
    await until(()=>run("chat.at(-1)?.a==='下一轮' && !job"),"JSON chat failed");
    assert.deepEqual(calls[2].messages.map(m=>m.role),["user","assistant","user"]);
    assert.equal(calls[2].messages[1].content,await run("chat[0].a"));
    assert.equal(calls[2].messages[2].content,"普通回复");
    await run("refs=[redis];$('question').value='继续解释';send()");
    await until(()=>run("chat.length===3 && !job"),"Repeated context request");
    assert.equal(calls[3].messages.filter(x=>x.content.includes('6381')).length,1);
    assert.equal(await run("chat.at(-1).files.length"),0);
    await run("resetChat();resume(0);$('question').value='等待停止';send()");
    await until(()=>run("chat.length===4 && chat.at(-1).a==='收到'"),"No partial text");
    await run("$('send').click()");
    assert.equal(await run("!job && chat.at(-1).error.includes('停止')"),true);
    await run("settings();$('key').value='invalid';$('test').click()");
    await until(()=>run("$('result').textContent.includes('401')"),"API error not shown");
    await run("m.close();review(0,0);$('applyDraft').click()");
    assert.equal(await run("body(redis).trim()"),"services: {}");
    await run("setBrowse('directory')");
    await dims(390,844,true);
    await send("Page.reload");
    await until(()=>run("document.querySelector('h1')?.textContent === 'Redis'"),"Mobile UI did not render");
    assert.equal(await run("document.querySelector('.browse [aria-pressed=true]').textContent"),"按目录");
    await run("setBrowse('purpose')");
    assert.equal(await run("config?.model==='test-model' && chat.length===4 && chat[0].done && answerBlocks.get(chat[0]).length===1"),true);
    assert.equal(await run("JSON.stringify(localStorage).includes('local-test')"),false);
    await run("settings(false,true); $('profileName').value='备用';$('endpoint').value=location.origin+'"+base+"/v1';$('model').value='another';$('key').value='second-secret';$('apiForm').requestSubmit()");
    assert.equal(await run("profiles.length===2 && !chat.length && config.model==='another'"),true);
    await run("$('profileSelect').selectedIndex=0;$('profileSelect').dispatchEvent(new Event('change'))");
    assert.equal(await run("config.model==='test-model' && chat.length===4 && config.key==='local-test'"),true);
    await run("resetChat();settings();$('keepHistory').checked=false;$('apiForm').requestSubmit()");
    assert.equal(await run("chat.length===0 && historyList.length===1 && !localStorage.getItem(historyKey(config.uid))"),true);
    await run("settings();$('endpoint').value=location.origin+'/another/v1';$('endpoint').dispatchEvent(new Event('input'))");
    assert.equal(await run("$('key').value"),'');
    await run("$('key').value='another';$('apiForm').requestSubmit()");
    assert.equal(await run("profiles.length===3 && !historyList.length && !chat.length"),true);
    await run("const oldConfirm=window.confirm;window.confirm=()=>true;settings();save();resume(0);removeChat(0)");
    assert.equal(await run("config.model==='test-model' && !historyList.length && !chat.length"),true);
    await run("settings();save();settings();save();window.confirm=oldConfirm");
    assert.equal(await run("!config && !sessionStorage.getItem(sessionKey) && !historyList.length"),true);
    assert.equal(await run("[...stars].includes(redis) && body(redis).includes('6378')"),true);
    assert.equal(await run("document.documentElement.scrollWidth<=390 && $('view').scrollWidth<=390"),true);
    await run("document.querySelector('#nav button:last-child').click(); document.querySelector('#nav [data-kind=Dockerfile]').click()");
    assert.equal(await run("$('app').classList.contains('show') && entries[id].kind==='Dockerfile' && !$('app').classList.contains('full')"),true);
    await run("toggleDirectory();go(redis);document.querySelector('.mobile').click()");
    assert.equal(await run("document.querySelector('#app').classList.contains('show') && getComputedStyle($('side')).display !== 'none'"),true);
    assert.equal(await run("document.querySelector('.purpose .leaf.on').clientHeight>=44 && $('side').scrollWidth<=$('side').clientWidth"),true);
    await run("toggleDirectory()");
    const failures=await run(`entries.flatMap((d,i)=>{
      go(i,0,false)
      return [...availableTabs().keys()].flatMap(t=>{
        tab=t
        view()
        const panel=$('view')
        const missing=[...panel.querySelectorAll('.markdown')].some(a=>!a.textContent.trim()||a.textContent.trim()==='undefined')
        return missing||panel.scrollWidth>390 ? [[d.path,t,panel.scrollWidth]] : []
      })
    })`)
    assert.deepEqual(failures,[])
    assert.equal(requests.every(url=>url.startsWith(origin+base+"/")),true,requests.join(", "));
    console.log("Catalog, mobile tabs, search, edit/diff, reload, favorites, AI configuration, streaming, follow-up, stop, errors and loopback-only requests: OK ("+(base||"/")+")");
  } finally {
    ws?.close();
    if(child && child.exitCode===null) { const done=once(child,"exit").catch(()=>{}); child.kill(); await Promise.race([done,pause(1500)]); }
    await new Promise(r=>server.close(r));
    await rm(profile,{recursive:true,force:true,maxRetries:3});
  }
}
main().catch(error=>{console.error(error);process.exitCode=1;});
