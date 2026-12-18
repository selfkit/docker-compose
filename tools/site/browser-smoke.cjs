/* Local browser smoke test against an already-built Jekyll directory.
 * Node 20: node --experimental-websocket tools/site/browser-smoke.cjs OUT [BASEURL]
 * Set CHROME_BIN to choose an installed Chrome/Chromium. No API calls are made.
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
  const server=createServer(async (req,res) => {
    try {
      const path=new URL(req.url,"http://localhost").pathname;
      if(!path.startsWith(base+"/")) throw Error("Base URL");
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
    await until(()=>run("document.querySelector('h1')?.textContent === 'Redis 单机'"),"Desktop UI did not render");
    assert.equal(await run("document.styleSheets.length"),1);
    await until(()=>run("document.querySelector('.brand img').naturalWidth > 0"),"Docker icon did not load");
    assert.equal(await run("document.querySelector('.brand').textContent"),"Compose Hub");
    assert.equal(await run("entries.length > 100 && document.querySelectorAll('#nav [data-kind]').length===3"),true);
    for(const kind of ['Dockerfile','KnowledgeBase','DockerCompose']){
      await run(`document.querySelector('#nav [data-kind="${kind}"]').click()`);
      assert.equal(await run("document.querySelector('#nav [aria-current]').dataset.kind"),kind);
      assert.equal(await run("document.querySelectorAll('#side .leaf').length"),await run(`entries.filter(d=>d.kind==='${kind}').length`));
    }
    await run("document.querySelector('#side .tree-heading button').click()");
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
    await run("document.querySelector('#searchBtn').click(); $('query').value='repomd.xml'; $('query').dispatchEvent(new Event('input')); $('hits').querySelector('button').click()");
    assert.equal(await run("document.querySelector('h1').textContent"),"CentOS 环境安装与卸载");
    assert.equal(await run("document.querySelector('mark')?.textContent"),"repomd.xml");
    await run("go(redis); [...document.querySelectorAll('.tools button')].find(b=>b.textContent.includes('编辑')).click(); $('editing').value=$('editing').value.replace('6378','6381'); $('editing').dispatchEvent(new Event('input')); document.querySelector('.tools button').click(); [...document.querySelectorAll('.status button')].find(b=>b.textContent==='对比原文').click()");
    assert.equal(await run("document.querySelector('.plus').textContent.includes('6381')"),true);
    await run("document.querySelector('[title=收藏]').click(); document.querySelector('#nav button:last-child').click(); ask(1); $('send').click()");
    assert.equal(await run("m.open && $('confirm-send') !== null && !job"),true);
    await run("$('confirm-send').click()");
    await until(()=>run("chat.at(-1)?.done && chat.at(-1).a.includes('6380')"),"Offline mock did not complete");
    await run("settings(); $('protocol').value='claude'; $('protocol').dispatchEvent(new Event('change')); $('key').value='demo-only'; testStream()");
    await until(()=>run("$('result')?.textContent.includes('未连接服务')"),"Claude mock test did not complete");
    await dims(390,844,true);
    await send("Page.reload");
    await until(()=>run("document.querySelector('h1')?.textContent === 'Redis 单机'"),"Mobile UI did not render");
    assert.equal(await run("[...stars].includes(redis) && body(redis).includes('6378')"),true);
    assert.equal(await run("document.documentElement.scrollWidth<=390 && $('view').scrollWidth<=390"),true);
    await run("document.querySelector('#nav button:last-child').click(); document.querySelector('#nav [data-kind=Dockerfile]').click()");
    assert.equal(await run("$('app').classList.contains('show') && entries[id].kind==='Dockerfile' && !$('app').classList.contains('full')"),true);
    await run("toggleDirectory();go(redis);document.querySelector('.mobile').click()");
    assert.equal(await run("document.querySelector('#app').classList.contains('show') && getComputedStyle($('side')).display !== 'none'"),true);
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
    console.log("Catalog, mobile tabs, search, edit/diff, reload, favorites, confirmation, both mock protocols and no outbound requests: OK ("+(base||"/")+")");
  } finally {
    ws?.close();
    if(child && child.exitCode===null) { const done=once(child,"exit").catch(()=>{}); child.kill(); await Promise.race([done,pause(1500)]); }
    await new Promise(r=>server.close(r));
    await rm(profile,{recursive:true,force:true,maxRetries:3});
  }
}
main().catch(error=>{console.error(error);process.exitCode=1;});
