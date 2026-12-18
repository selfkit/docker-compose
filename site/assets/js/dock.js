let testCancel=null;
function stopTest(){ if(testCancel){testCancel();testCancel=null} }
const $=s=>document.getElementById(s),esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const m=$("modal")
const icons={search:'M20 20l-5-5 M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0',gear:'M3 6h6m4 0h8M3 18h10m4 0h4M9 4v4h4V4zM13 16v4h4v-4z',star:'M12 2l3 6.5 7 1-5 5 1 7-6-3.5-6 3.5 1-7-5-5 7-1z',ai:'M10 3q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9M19 2v6M16 5h6',copy:'M9 9h12v12H9zM15 6V3H3v12h3',book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6v14',cube:'M12 2 2 7v10l10 5 10-5V7zM2 7l10 5 10-5M12 12v10'}
function icon(k,fill='none'){return '<svg width="18" height="18" viewBox="0 0 24 24" fill="'+fill+'" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+icons[k]+'"/></svg>'}
const types=['全部','Compose','应用配置','安装教程','配置规则','故障排查']
async function copyText(b){let pre=b.closest('.editor,.box').querySelector('pre').cloneNode(true);pre.querySelectorAll('i').forEach(n=>n.remove());try{await navigator.clipboard.writeText(pre.textContent);b.textContent='已复制'}catch{b.textContent='请手动选择复制'}}
function openBox(title,html){stopTest();m.innerHTML='<div class="row"><h2>'+title+'</h2><span class="sp"></span><button onclick="m.close()" aria-label="关闭">✕</button></div>'+html;if(!m.open)m.showModal();m.scrollTop=0}
const protocols={
  openai:{label:'OpenAI · Chat Completions',url:'https://api.openai.com/v1/chat/completions',model:'demo-openai'},
  claude:{label:'Claude · Messages',url:'https://api.anthropic.com/v1/messages',model:'demo-claude'}
}
let config
function settings(){
openBox('API 设置',`<p class="note">离线原型 · 仅填写模拟 Key。问答、YAML 生成和连接测试均使用流式输出。</p>
<form id="apiForm" novalidate autocomplete="off">
<label>接口协议<select id="protocol" onchange="preset()"><option value="openai">OpenAI · Chat Completions</option><option value="claude">Claude · Messages</option></select></label>
<label>完整请求地址<input id="endpoint" type="url" required pattern="https://.+" oninput="$('key').value='';$('withKey').checked=false;preview()"></label>
<label>完整模型 ID<input id="model" required oninput="preview()" placeholder="填写服务商提供的完整 model 值"></label>
<label>API Key<input type="password" required id="key" autocomplete="off" placeholder="只填模拟 Key，无需 Bearer 前缀"></label>
<section class="note" style="margin:14px 0">
<div class="row" style="flex-wrap:wrap"><b>本地备份</b><span class="sp"></span>
<input hidden type="file" id="backupFile" accept=".json,application/json" onchange="importConfig(this)">
<button type="button" onclick="$('backupFile').click()">导入 JSON</button>
<button type="button" class="main" onclick="exportConfig()">导出 JSON</button></div>
<label style="margin:6px 0 0"><input id="withKey" type="checkbox"> 包含 API Key（明文，请勿分享或提交到仓库）</label>
<div id="backupStatus" role="status" class="muted">导出当前表单。导入仅回填，不联网、不自动保存。</div></section>
<details><summary>请求预览 · POST / SSE · stream: true</summary><pre class="note" id="payload"></pre></details>
<p class="muted">地址直接使用，不拼接路径。切换协议或修改地址会清空 Key。刷新后配置失效。</p>
<div class="row" style="flex-wrap:wrap"><button type="button" onclick="save()">清除配置</button><span class="sp"></span><button type="button" onclick="testStream()">模拟流式测试</button><button class="main">模拟保存</button></div>
<div id="result"></div></form>`)
$('protocol').value=config?.protocol||'openai'
preset(config)
$('apiForm').onsubmit=e=>{e.preventDefault();if(valid())save({protocol:$('protocol').value,url:$('endpoint').value.trim(),model:$('model').value.trim(),key:$('key').value.trim()})}
}
function checkBackup(c){
if(c?.version!==1 || !['openai','claude'].includes(c.protocol))throw Error('不支持的配置版本或协议')
checkEndpoint(c.url)
if(typeof c.model!=='string'||!c.model.trim())throw Error('缺少模型 ID')
if(c.key!==undefined&&(typeof c.key!=='string'||!c.key.trim()))throw Error('Key 为空或格式错误')
}
function checkEndpoint(url){
if(typeof url!=='string'||!/^https:\/\//i.test(url)||!URL.canParse(url))throw Error('请填写完整 HTTPS 地址')
const u=new URL(url)
if(u.username||u.password||u.hash||u.search)throw Error('请求地址不能包含账号、密码、查询参数或片段')
}
function exportConfig(){
const c={version:1,protocol:$('protocol').value,url:$('endpoint').value.trim(),model:$('model').value.trim()}
if($('withKey').checked)c.key=$('key').value.trim()
try{checkBackup(c)}catch(e){$('backupStatus').textContent=e.message;return}
const a=document.createElement('a')
a.href=URL.createObjectURL(new Blob([JSON.stringify(c,null,2)],{type:'application/json'}))
a.download='compose-dock-'+c.protocol+(c.key?'-private':'')+'.json'
a.click()
setTimeout(()=>URL.revokeObjectURL(a.href),1000)
$('withKey').checked=false
$('backupStatus').textContent=c.key?'已请求下载含明文 Key 的备份，请妥善保管。':'已请求下载配置，未包含 Key。'
}
async function importConfig(input){
const file=input.files[0]
if(!file)return
input.value=''
const status=$('backupStatus')
try{
const c=JSON.parse(await file.text())
checkBackup(c)
if(!status.isConnected)return
$('protocol').value=c.protocol
preset(c)
$('withKey').checked=false
status.textContent='已载入表单，'+(c.key?'包含 Key。':'请补填 Key。')+'核对请求地址后再保存。'
}catch(e){status.textContent='导入失败，原配置未变。'+(e instanceof SyntaxError?'JSON 格式错误':e.message)}
}
function preset(c){
$('withKey').checked=false
let p=c||protocols[$('protocol').value]
$('endpoint').value=p.url;$('model').value=p.model;$('key').value=p.key||''
preview()
}
function valid(){
$('endpoint').setCustomValidity('')
try{checkEndpoint($('endpoint').value)}catch(e){$('endpoint').setCustomValidity(e.message)}
for(let id of ['model','key'])$(id).setCustomValidity($(id).value.trim()?'':'请填写完整内容')
return $('apiForm').reportValidity()
}
function preview(){
stopTest();$('result').textContent=''
let claude=$('protocol').value==='claude'
let headers=claude?'x-api-key: ***\nanthropic-version: 2023-06-01':'Authorization: Bearer ***'
let body={model:$('model').value.trim(),stream:true,messages:[{role:'user',content:'仅回复 OK'}]}
if(claude)body.max_tokens=64
$('payload').textContent='POST '+$('endpoint').value+'\nContent-Type: application/json\nAccept: text/event-stream\n'+headers+'\n\n'+JSON.stringify(body,null,2)
}
function save(c){config=c;$('gear').innerHTML=icon('gear')+(c?'已配置 · 演示':'API 设置');m.close();drawChat()}
function testStream(){if(valid())streamDemo('OK',()=>{$('result').textContent='模拟完成 · OK（未连接服务）'})}
function streamDemo(text,done){
  stopTest()
  $('result').innerHTML='<div class="row"><small id="state">模拟流式输出中</small><button id="stop">停止生成</button></div><pre class="note" id="partial"></pre>'
  $('stop').onclick=()=>{stopTest();$('state').textContent='已停止 · 内容不完整';$('stop').remove()}
  testCancel=dockMockStream.run($('protocol').value, text, {
    text: chunk=>$('partial').textContent+=chunk,
    done: ()=>{testCancel=null;done()}
  })
}
m.addEventListener('close',()=>{if(m.open)return;stopTest();m.replaceChildren()})
const draft=`services:
  redis:
    image: redis:6.2.6
    ports:
      - "127.0.0.1:6380:6379"
    volumes:
      - ./data:/data
    restart: unless-stopped`
Object.assign(icons,{clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',down:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',edit:'M3 21l5-1L21 7l-4-4L4 16zM14 6l4 4',moon:'M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z',term:'M4 6l6 6-6 6m9 0h7',file:'M5 2h9l5 5v15H5zM14 2v6h5M9 13h6m-6 4h4',layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5'})
$('searchBtn').innerHTML=icon('search')+'<span>搜索配置、文档、报错</span><span class="sp"></span><kbd>⌘ K</kbd>'
$('theme').innerHTML=icon('moon');$('gear').insertAdjacentHTML('afterbegin',icon('gear'));$('spark').innerHTML=icon('ai')
let id=0,page=0,tab=0,editing=false,diff=false,refs=[0,10],stars=loadStars(),recent=[0],changes={},chat=[],historyList=[],job,openAI=innerWidth>1080
const groups=[['缓存',[0,1,10]],['数据库',[2,4]],['搜索引擎',[11,5]],['Web 服务',[3]]],docs=[['安装教程',[6]],['配置规则',[7]],['故障排查',[8,9]]],pages=['配置仓库','知识库','AI 工作台'],related=[[10,1,7],[0,7],[7],[7],[7],[11],[9],[0,2],[0],[6],[0],[5,7]]
const starKey = 'compose-dock:demo-stars:v1'
function loadStars(){
  try {
    const paths = new Set(JSON.parse(localStorage.getItem('compose-dock:demo-stars:v1') || '[]'))
    return new Set(data.map((d,i)=>paths.has(d[2])?i:null).filter(i=>i!==null))
  } catch { return new Set() }
}
function toggleStar(i){
  stars.has(i)?stars.delete(i):stars.add(i)
  try { localStorage.setItem(starKey, JSON.stringify([...stars].map(i=>data[i][2]))) } catch {}
  render()
}
const name=i=>data[i][2].split('/').pop(),body=i=>changes[i]??data[i][5],isDoc=i=>data[i][1]>2
function mark(i){return i===0||i===1?'<span class="mark redis"><svg viewBox="0 0 32 32"><path fill="#d4232a" d="M1 17h30v7l-15 7-15-7z"/><path fill="#ff534c" stroke="white" d="M1 20l15-7 15 7-15 7zM1 15l15-7 15 7-15 7zM1 10l15-7 15 7-15 7z"/><path fill="white" d="M8 10l5-2 5 2-5 2zM18 8l4-1 2 2-4 1z"/></svg></span>':isDoc(i)||data[i][1]===2?icon('file'):'<span class="mark" style="background:'+data[i][4]+'">'+data[i][0][0]+'</span>'}
function go(i){id=i;tab=0;editing=diff=false;page=+isDoc(i);recent=[i,...recent.filter(x=>x!==i)];if(innerWidth<=1080)openAI=false;refs=[id,...([0,11].includes(i)?[related[i][0]]:[])];$('app').classList.remove('show');m.close();render();$('view').scrollTop=0}
function switchPage(p){if(p===2){page=2;openAI=true;$('app').classList.remove('show');render()}else go(recent.find(i=>+isDoc(i)===p)??(p?6:0))}
function layout(){$('app').classList.toggle('closed',!openAI&&page!==2);$('app').classList.toggle('full',page===2)}
function closeAI(){openAI=false;if(page===2)page=+isDoc(id);render()}
function item(i){return '<button class="'+(id===i?'on':'')+'" onclick="go('+i+')">'+mark(i)+data[i][0]+'<span class="sp"></span>'+(stars.has(i)?'★':'')+'</button>'}
function collection(title,ids){openBox(title,ids.map(item).join('<br>')||'<p>还没有收藏，点击标题旁的星标即可添加。</p>')}
function render(){
layout()
$('nav').innerHTML=pages.map((p,i)=>'<button class="'+(page===i?'on':'')+'" onclick="switchPage('+i+')">'+icon(['cube','book','ai'][i])+p+'</button>').join('')
$('side').innerHTML=(page===2?'<button class="main" onclick="resetChat()">＋ 新对话</button><hr><small>本次浏览的对话</small>'+historyList.map((x,i)=>'<button style="white-space:normal;text-align:left" onclick="resume('+i+')">'+esc(x.q.slice(0,22))+'</button>').join('')+'<button onclick="historyList=[];resetChat()">清空历史</button>':`<button onclick="collection('我的收藏',[...stars])">${icon('star')}我的收藏<span class="sp"></span><small>${stars.size}</small></button><button onclick="collection('最近浏览',recent)">${icon('clock')}最近浏览</button><hr>`+(page?docs:groups).map(([g,ids])=>'<details open><summary>'+g+'</summary>'+ids.map(item).join('')+'</details>').join(''))+'<div class="sp"></div><footer>'+icon('layers')+'　docker-compose　·　样例</footer>'
view();drawChat()
}
function view(){
let [title,t,path,desc]=data[id],star=stars.has(id)
let head=`<p class="note" id="demo-note">演示数据 · 未对齐现有仓库 · 请勿直接部署</p><div class="row crumb">${icon(page===1?'book':'layers')} ${pages[+isDoc(id)]}　/　${(isDoc(id)?docs:groups).find(g=>g[1].includes(id))[0]}<span class="sp"></span><button class="blue" onclick="openAI=!openAI;layout();view()">${icon('ai')}${openAI?'收起助手':'AI 助手'}</button></div>
<div class="row title">${mark(id)}<h1>${title}</h1><span class="pill">${types[t]}</span><span class="sp"></span><button title="收藏" onclick="toggleStar(${id})">${icon('star',star?'#ffbc36':'none')}</button></div><p class="desc">${desc}</p>`
let link='<p class="muted">演示路径：'+esc(path)+' · 暂未接入仓库原文</p>'
if(isDoc(id)){$('view').innerHTML=head+'<article>'+esc(body(id))+'</article><div class="row">'+link+'<button onclick="ask(0)">问 AI</button></div><hr><h3>相关阅读</h3>'+links();return}
let tabs=['配置文件','部署说明','常见问题','关联文件']
head+='<div class="tabs">'+tabs.map((t,i)=>'<button onclick="tab='+i+';view()" class="'+(i===tab?'on':'')+'">'+t+'</button>').join('')+'</div>'
let start=t===1?'docker compose -f '+name(id)+' config -q':'',cmd=start?`<section class="box"><div class="row"><h3>${icon('term')}　校验命令示例</h3><span class="sp"></span><button onclick="copyText(this)">${icon('copy')}复制</button></div><pre style="padding:0"><code>${start}</code></pre><small>仅说明用法：演示片段不是可部署文件。</small></section>`:''
let content=tab===3?'<h3>'+path+'</h3><p class="note">'+desc+'</p>'+links()+link:tab===2?'<article>'+['连接失败？检查 REDIS_PORT，宿主机默认映射 6378 → 6379。','节点无法通信？检查服务端口与集群通信端口是否均可达。','宿主机连接失败？检查 MYSQL_PORT，默认 3316。','站点未更新？检查 ./conf/ 挂载及配置加载状态。','无法访问 1433？先核对端口占用与容器日志。','修改配置没有生效？演示示例使用环境变量，未挂载本文件。'][id]+'</article>':tab===1?'<article>'+desc+'\n\n'+(start?'请在原项目目录检查映射端口和挂载路径，再验证完整配置。\n\ndocker compose -f '+name(id)+' config -q':'应用配置需由对应服务加载，不能直接启动。')+'</article>'+cmd+link:codePanel()+cmd
if(tab===2)content='<article>'+content.split('<article>')[1].replace('undefined',id===10?'配置未生效？核对 redis.conf 的挂载路径和启动参数。':'端口不通？核对 ES_PORT 和容器日志。')+'<button onclick="ask(2)">继续排查 →</button>'+links()
$('view').innerHTML=head+content
}
function links(){return related[id].map(i=>'<button class="link" onclick="go('+i+')">'+mark(i)+data[i][0]+'<span class="sp"></span><small>'+types[data[i][1]]+'　→</small></button>').join('')}
function lines(s){return esc(s).split('\n').map((l,i)=>'<i>'+(i+1)+'</i>'+l.replace(/^(\s*[\w.-]+:)(.*)$/,'<b>$1</b><span>$2</span>').replace(/^(\s*- )(.*)$/,'$1<span>$2</span>')).join('\n')}
function compare(a,b){
let old=a.split('\n'),fresh=b.split('\n'),out=[],i=0,j=0
while(i<old.length||j<fresh.length){
if(old[i]===fresh[j]){out.push('  '+esc(old[i++]));j++}
else if(j===fresh.length||(i<old.length&&!fresh.includes(old[i],j)))out.push('<div class="minus">− '+esc(old[i++])+'</div>')
else out.push('<div class="plus">+ '+esc(fresh[j++])+'</div>')
}return out.map(l=>l.startsWith('<div')?l:'<div>'+l+'</div>').join('')
}
function download(s,n){return '<button data-filename="'+n+'" data-text="'+encodeURIComponent(s)+'" onclick="downloadText(this)">'+icon('down')+'下载</button>'}
function downloadText(button){
  const a=document.createElement('a');
  a.download=button.dataset.filename;
  a.href=URL.createObjectURL(new Blob([decodeURIComponent(button.dataset.text)], {type:'text/plain;charset=utf-8'}));
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
function codePanel(){
let s=body(id),dirty=s!==data[id][5]
return `<div class="editor"><div class="tools"><span class="filename"><b>{ }</b>${name(id)}</span><span class="sp"></span>${editing?'<button onclick="editing=false;view()">完成编辑</button>':diff?'':`<button onclick="editing=true;view();$('editing').focus()">${icon('edit')}编辑</button><button onclick="copyText(this)">${icon('copy')}复制</button>${download(s,'snippet-'+name(id))}`}</div>${editing?`<textarea id="editing" class="edit" spellcheck="false" rows="${Math.max(8,s.split('\n').length)}" oninput="changes[${id}]=this.value">${esc(s)}</textarea>`:'<pre>'+(diff?compare(data[id][5],s):lines(s))+'</pre>'}</div>
<div class="row status"><small>${editing?'浏览器内编辑':dirty?'已修改 · 临时草稿':'演示片段 · '+s.split('\n').length+' 行'}</small><span class="sp"></span>${dirty&&!editing?'<button onclick="diff=!diff;view()">'+(diff?'返回草稿':'对比原文')+'</button><button onclick="delete changes['+id+'];diff=false;view()">恢复原文</button>':''}</div>`
}
function searchBox(){openBox('全局搜索','<p><input type="search" id="query" placeholder="服务、端口、文档或报错…" oninput="results()"></p><div id="hits"></div>');results();$('query').focus()}
function results(){
let s=$('query').value.toLowerCase().trim(),rank=i=>[data[i][0],data[i][3],data[i][5]].findIndex(v=>v.toLowerCase().includes(s))
let ids=data.map((d,i)=>i).filter(i=>s.split(/\s+/).every(term => data[i].join(' ').toLowerCase().includes(term))).sort((a,b)=>(rank(a)<0?3:rank(a))-(rank(b)<0?3:rank(b)))
$('hits').innerHTML=[false,true].map(doc=>{let list=ids.filter(i=>isDoc(i)===doc);return list.length?'<small>'+pages[+doc]+'</small>'+list.map(i=>'<button onclick="go('+i+')">'+mark(i)+'<div>'+data[i][0]+'<small>'+data[i][3]+'</small></div></button>').join(''):''}).join('')||'<p>未找到匹配资料</p>'
$('hits').innerHTML+='<button class="blue" onclick="askSearch()">'+icon('ai')+'带到 AI 助手 →</button>'
}
function askSearch(){let s=$('query').value;m.close();openAI=true;layout();view();$('question').value=s;$('question').focus()}
function pickRefs(){openBox('引用资料',data.map((d,i)=>'<label><input type="checkbox" '+(refs.includes(i)?'checked':'')+' onchange="this.checked?refs.push('+i+'):refs.splice(refs.indexOf('+i+'),1);drawRefs()"> '+d[0]+' · '+name(i)+'</label>').join('')+'<button class="main" onclick="m.close()">完成</button>')}
function drawRefs(){$('refs').innerHTML='<small>当前引用　'+refs.length+'</small><br>'+refs.map((i,k)=>'<button class="chip" onclick="refs.splice('+k+',1);drawRefs()">'+icon('file')+name(i)+' ×</button>').join('')}
function resetChat(){stopJob();chat=[];$('question').value='';render()}
function resume(i){stopJob();chat=[historyList[i]];refs=[...chat[0].refs];$('app').classList.remove('show');drawChat()}
function drawChat(){
drawRefs()
let t=$('thread')
t.innerHTML=chat.map((x,i)=>'<div class="bubble">'+esc(x.q)+'</div><div class="answer">'+(x.yaml?'<div class="editor"><pre>'+esc(x.a)+'</pre></div>':esc(x.a))+'</div>'+(x.stopped?'<small>已停止 · 内容不完整</small>':x.done&&x.yaml?'<div class="row"><button onclick="review('+i+')">对比原文</button>'+download(x.a,'compose.yaml')+'</div><small>本机示例 · 未启用认证，未验证</small>':'')+'<div>'+x.refs.map(j=>'<button class="blue compact" onclick="go('+j+')">↗ '+data[j][0]+'</button>').join('')+'</div>').join('')||'<h3 class="intro">想处理什么问题？</h3>'+['解释当前配置','生成 Redis 单机 YAML','排查启动失败','修改 Redis 端口并对比'].map((v,i)=>'<button class="suggest" onclick="ask('+i+')">'+icon(['book','file','term','edit'][i])+v+'<span class="sp"></span>↗</button>').join('')
if(chat.length)t.scrollTop=t.scrollHeight
$('modelInfo').textContent=(config?config.model+' · ':'')+'离线演示 · 不发送网络请求'
$('send').textContent=job?'停止':'发送 ↑'
}
function review(i){let x=chat[i];openBox('Redis 单机 · 草稿对比','<p>红色为移除，绿色为新增。示例省略演示配置文件挂载。</p><div class="editor"><pre>'+compare(data[0][5],x.a)+'</pre></div><p><button class="main" onclick="changes[0]=chat['+i+'].a;go(0)">应用到临时草稿</button></p>')}
function ask(n){if(job)return;openAI=true;layout();view();if(n===1||n===3)refs=[0,7];drawRefs();$('question').value=['解释当前引用的配置或笔记','生成 Redis 单机 YAML，仅绑定本机 6380','启动失败，应该先检查什么？','把 Redis 端口改为 6380 并对比'][n];$('question').focus()}
function stopJob(){if(!job)return;job();job=null;chat.at(-1).stopped=true;drawChat()}
function send(){
if(job)return stopJob()
let q=$('question').value.trim();if(!q)return $('question').focus()
  const selected = [...refs]
  openBox('确认模拟请求','<p>只在本机模拟，不会联网。</p><pre>'+esc(q)+'</pre>'+selected.map(i=>'<details><summary>'+esc(data[i][0])+'</summary><pre>'+esc(data[i][5])+'</pre></details>').join('')+'<p><button class="main" id="confirm-send">开始模拟</button></p>')
  $('confirm-send').onclick = () => { m.close(); runSimulation(q, selected) }
}
function runSimulation(q, selected){
$('question').value=''
let yaml=/redis/i.test(q)&&/生成|修改|改为/.test(q)&&selected.includes(0)
let a=yaml?draft:!selected.length?'未选择资料，请添加引用。':/启动失败/.test(q)?'先在完整项目目录检查 docker compose -f 文件名 config -q，再查看对应服务日志和端口占用。\n'+data[selected[0]][3]:/生成|修改/.test(q)?'离线原型仅提供 Redis 单机生成示例。请引用 Redis 单机并输入「生成 Redis 单机 YAML」。':selected.map(i=>data[i][0]+' · '+data[i][3]).join('\n\n')
let x={q,a:'',refs:selected,yaml};chat.push(x)
job = dockMockStream.run(config?.protocol || 'openai', a, {
    text: chunk => { x.a += chunk; drawChat() },
    done: () => { job=null; x.done=true; historyList.unshift(x); if(page===2)render();else drawChat() }
  })
drawChat()
}
document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(!m.open)searchBox()}if(e.key==='Enter'&&!e.isComposing&&!e.shiftKey&&e.target===$('question')&&!job){e.preventDefault();send()}if(e.target===$('query')&&e.key==='Enter'){e.preventDefault();$('hits').querySelector('button').click()}})
render()
