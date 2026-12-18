let testCancel=null;
function stopTest(){ if(testCancel){testCancel();testCancel=null} }
const $=s=>document.getElementById(s),esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const m=$("modal")
const icons={search:'M20 20l-5-5 M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0',gear:'M3 6h6m4 0h8M3 18h10m4 0h4M9 4v4h4V4zM13 16v4h4v-4z',star:'M12 2l3 6.5 7 1-5 5 1 7-6-3.5-6 3.5 1-7-5-5 7-1z',ai:'M10 3q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9M19 2v6M16 5h6',copy:'M9 9h12v12H9zM15 6V3H3v12h3',book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6v14',cube:'M12 2 2 7v10l10 5 10-5V7zM2 7l10 5 10-5M12 12v10'}
function icon(k,fill='none'){return '<svg width="18" height="18" viewBox="0 0 24 24" fill="'+fill+'" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+icons[k]+'"/></svg>'}
async function copyText(b){let pre=b.closest('.editor,.box').querySelector('pre').cloneNode(true);pre.querySelectorAll('i').forEach(n=>n.remove());try{await navigator.clipboard.writeText(pre.textContent);b.textContent='已复制'}catch{b.textContent='请手动选择复制'}}
function openBox(title,html){stopTest();m.innerHTML='<div class="row"><h2>'+title+'</h2><span class="sp"></span><button onclick="m.close()" aria-label="关闭">✕</button></div>'+html;if(!m.open)m.showModal();m.scrollTop=0}
const protocols={
  openai:{url:'https://api.openai.com/v1',model:''},
  claude:{url:'https://api.anthropic.com/v1/messages',model:''}
}
const sessionKey='compose-hub:connection'
let config
try{
  const saved=sessionStorage.getItem(sessionKey)
  if(saved){
    const c=JSON.parse(saved)
    checkBackup(c)
    if(c.key)config=c
  }
}catch(error){console.warn('无法恢复 AI 设置',error.message)}

function settings(required=false){
  openBox(required?'请先配置 AI 连接':'AI 连接设置',`
    <form id="apiForm" novalidate autocomplete="off">
      <p class="muted">浏览器直连服务商，需允许跨域请求。测试和对话可能产生费用。只使用自己的受限密钥，并核对请求地址。</p>
      <label>接口协议<select id="protocol" onchange="preset()"><option value="openai">OpenAI · Chat Completions</option><option value="claude">Claude · Messages</option></select></label>
      <label>API 地址<input id="endpoint" type="url" required oninput="$('key').value='';$('withKey').checked=false;preview()"></label>
      <small id="payload"></small>
      <label>模型 ID<input id="model" required placeholder="填写服务商提供的模型名称" oninput="preview()"></label>
      <label>API Key<input type="password" required id="key" autocomplete="off" placeholder="无需 Bearer 前缀" oninput="preview()"></label>
      <label><input type="checkbox" id="remember"> 本标签页刷新后保留连接和密钥（明文 sessionStorage）</label>
      <section class="backup">
        <div class="row"><b>配置备份</b><span class="sp"></span>
        <input hidden type="file" id="backupFile" accept=".json,application/json" onchange="importConfig(this)">
        <button type="button" onclick="$('backupFile').click()">导入 JSON</button>
        <button type="button" onclick="exportConfig()">导出 JSON</button></div>
        <label><input id="withKey" type="checkbox"> 导出时包含明文 API Key，请勿分享</label>
        <small id="backupStatus" role="status">导入仅回填表单，请核对地址后保存。</small>
      </section>
      <p class="muted">发送时会附带当前引用（含编辑草稿）和本次对话历史。切换服务地址或清除配置会清空会话。</p>
      <div class="row"><button type="button" onclick="save()">清除配置</button><span class="sp"></span><button type="button" id="test" onclick="testStream()">测试连接</button><button class="main">保存连接</button></div>
      <div id="result" role="status"></div>
    </form>`)
  $('protocol').value=config?.protocol||'openai'
  preset(config)
  $('remember').checked=!!config?.remember
  $('apiForm').onsubmit=e=>{e.preventDefault();if(valid())save({...formConfig(),remember:$('remember').checked})}
}
function formConfig(){
  return {version:1,protocol:$('protocol').value,url:$('endpoint').value.trim(),model:$('model').value.trim(),key:$('key').value.trim()}
}
function checkBackup(c){
  if(c?.version!==1 || !['openai','claude'].includes(c.protocol))throw Error('不支持的配置版本或协议')
  if(typeof c.url!=='string'||!URL.canParse(c.url))throw Error('请填写有效的 API 地址')
  aiClient.endpoint(c.protocol,c.url)
  if(typeof c.model!=='string'||!c.model.trim())throw Error('缺少模型 ID')
  if(c.key!==undefined&&(typeof c.key!=='string'||!c.key.trim()||/[\r\n]/.test(c.key)))throw Error('请填写有效的 API Key')
}
function exportConfig(){
const c=formConfig()
if(!$('withKey').checked)delete c.key
try{checkBackup(c)}catch(e){$('backupStatus').textContent=e.message;return}
const a=document.createElement('a')
a.href=URL.createObjectURL(new Blob([JSON.stringify(c,null,2)],{type:'application/json'}))
a.download='compose-hub-'+c.protocol+(c.key?'-private':'')+'.json'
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
  try{
    if(!window.isSecureContext)throw Error('请通过 HTTPS 或 localhost 打开本站')
    checkBackup(formConfig())
    return true
  }catch(error){$('result').textContent=error.message;return false}
}
function preview(){
  stopTest();$('result').textContent=''
  const {protocol,url}=formConfig()
  try{$('payload').textContent='POST '+aiClient.endpoint(protocol,url)}
  catch{$('payload').textContent='填写完整接口地址或 OpenAI Base URL（含版本路径）'}
}
function save(c){
  try{
    if(c?.remember)sessionStorage.setItem(sessionKey,JSON.stringify(c))
    else if(config?.remember)sessionStorage.removeItem(sessionKey)
  }catch{$('result').textContent='无法访问标签页存储，请检查浏览器权限';return}
  stopJob()
  if(!c||config&&(config.url!==c.url||config.protocol!==c.protocol)){
    historyList=[];chat=[]
  }
  config=c
  m.close()
  if(workbench)render()
  else drawChat()
  $('question').focus()
}
function errorText(error,c){
  return error.message.replaceAll(c.key,'***')
}
async function testStream(){
  if(testCancel){stopTest();$('result').textContent='已停止测试';return}
  if(!valid())return
  const c=formConfig(),controller=new AbortController()
  testCancel=()=>{controller.abort();$('test').textContent='测试连接'}
  $('test').textContent='停止测试'
  $('result').textContent='正在请求模型…'
  try{
    await aiClient.request(c,[{role:'user',content:'仅回复 OK'}],()=>{},controller.signal)
    if(!controller.signal.aborted)$('result').textContent='连接成功 · '+c.model
  }catch(error){
    if(!controller.signal.aborted)$('result').textContent=errorText(error,c)
  }finally{
    if(!controller.signal.aborted){testCancel=null;$('test').textContent='测试连接'}
  }
}
m.addEventListener('close',()=>{if(m.open)return;stopTest();m.replaceChildren()})
Object.assign(icons,{
  folder:'M3 6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
  collapse:'M6 3l6 6 6-6M6 21l6-6 6 6',
  clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',down:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',edit:'M3 21l5-1L21 7l-4-4L4 16zM14 6l4 4',moon:'M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z',term:'M4 6l6 6-6 6m9 0h7',file:'M5 2h9l5 5v15H5zM14 2v6h5M9 13h6m-6 4h4',layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5'})
$('searchBtn').innerHTML=icon('search')+'<span>搜索配置、文档、报错</span><span class="sp"></span><kbd>⌘ K</kbd>'
$('theme').innerHTML=icon('moon');$('gear').insertAdjacentHTML('afterbegin',icon('gear'));$('spark').innerHTML=icon('ai')
const entries=catalog.entries, docs=catalog.docs
const kinds={Dockerfile:'Dockerfile',DockerCompose:'Docker Compose',KnowledgeBase:'知识库'}
const attr=s=>esc(s).replaceAll('"','&quot;')
const byPath=new Map(entries.map((d,i)=>[d.path,i]))
const redis=byPath.get('DockerCompose/redis/docker-compose-redis.yml')
const name=i=>entries[i].path.split('/').pop()
const isDoc=i=>entries[i].kind==='KnowledgeBase'
const titles={'docker-compose-redis.yml':'Redis 单机','docker-compose-redis-cluster.yml':'Redis 集群','docker-compose-nginx.yml':'Nginx · OpenResty','docker-compose-nginxui.yml':'Nginx UI','docker-compose-certd.yml':'CertD'}
// Sections with unambiguous entry names are local to that entry.
// Other prose stays shared within the service directory.
const sections={
  redis:{'单机连接':'redis','密码':'redis','集群初始化':'redis-cluster'},
  nginx:{'OpenResty 服务':'nginx','SSL 证书':'certd','管理界面':['nginxui','openresty-manager'],'Nginx UI':'nginxui','openresty-manager':'openresty-manager'},
  Windows:{'Logstash 从 Redshift 同步到 Elasticsearch':'logstash'},
  elasticsearch:{'多节点与 Kibana 入口':'elasticsearch-share'},
  navigation:{'启动 vam-nav':'vam-nav','oasis':'oasis'},
  transferfiles:{'transferfiles':'transferfiles','PairDrop (推荐)':'pairdrop'}
}
function guideFor(d){
  const page=docs[d.guide]
  if(!d.services)return page
  const file=d.path.split('/').pop()
  const rules=sections[d.path.split('/').at(-2)]
  const key=file.replace(/^docker-compose-/,'').replace(/\.ya?ml$/,'')
  const template=document.createElement('template')
  template.innerHTML=page.html
  let skip=0
  for(const node of [...template.content.children]){
    if(/^H[1-6]$/.test(node.tagName)){
      const level=Number(node.tagName[1])
      if(level<=skip)skip=0
      const label=node.textContent.trim(), target=rules?.[label]
      if(!skip && (target?![target].flat().includes(key):level===2&&/\.ya?ml$/.test(label)&&label!==file))skip=level
    }
    if(skip||node.querySelector('a[data-doc$="ISSUES.md"]'))node.remove()
  }
  return {html:template.innerHTML,text:template.content.textContent}
}
for(const [i,d] of entries.entries()){
  const guide=docs[d.guide]?.text||''
  if(d.guide)d.manual=guideFor(d)
  const title=guide.split('\n')[0].replace(/^#+\s*/,'').split(' · ')[0]
  if(!isDoc(i)){
    const single=guide.split(/^## \[.*\.ya?ml\]/gm).length===2
    d.title=titles[name(i)]||((single||!d.services)&&title?title:d.title)
  }else d.text=docs[d.path].text
  d.title=d.title.replaceAll('`','')
  d.desc=d.services?d.services.join(' · '):d.path
}
const starKey='compose-dock:stars:v2'
const openGroups=new Set(),stars=new Set()
try{
  for(const path of JSON.parse(localStorage.getItem(starKey)||'[]')){
    if(byPath.has(path))stars.add(byPath.get(path))
  }
}catch{/* Storage disabled */}
let id=redis??0,workbench=false,tab=0,editing=false,diff=false,refs=[id],recent=[],changes={},chat=[],historyList=[],job,openAI=innerWidth>1080,selectedFile=0
const body=i=>changes[i]??entries[i].text
function toggleStar(i){
  stars.has(i)?stars.delete(i):stars.add(i)
  try{localStorage.setItem(starKey,JSON.stringify([...stars].map(i=>entries[i].path)))}catch{}
  render()
}
function mark(i){
  if(entries[i].path.startsWith('DockerCompose/redis/'))return '<span class="mark redis"><svg viewBox="0 0 32 32"><path fill="#d4232a" d="M1 17h30v7l-15 7-15-7z"/><path fill="#ff534c" stroke="white" d="M1 20l15-7 15 7-15 7zM1 15l15-7 15 7-15 7zM1 10l15-7 15 7-15 7z"/><path fill="white" d="M8 10l5-2 5 2-5 2zM18 8l4-1 2 2-4 1z"/></svg></span>'
  if(isDoc(i))return icon('file')
  return `<span class="mark" style="background:${entries[i].services?'#008579':'#2674c7'}">${esc(entries[i].title[0].toUpperCase())}</span>`
}
function item(i){
  return `<button class="link" onclick="go(${i})">${mark(i)}<span>${esc(entries[i].title)}<small>${esc(entries[i].path)}</small></span></button>`
}
function collection(title,ids){openBox(title,ids.map(item).join('')||'<p>还没有收藏，点击标题旁的星标即可添加。</p>')}
function tree(rows){
  const root={dirs:new Map(),items:[]}
  rows.forEach(({path},i)=>{
    let node=root
    for(const segment of path.split('/').slice(0,-1)){
      if(!node.dirs.has(segment))node.dirs.set(segment,{dirs:new Map(),items:[]})
      node=node.dirs.get(segment)
    }
    node.items.push(i)
  })
  return root
}
const navigation=tree(entries)
const categories=Object.keys(kinds).filter(k=>navigation.dirs.has(k)).map(kind=>({
  kind, count:entries.filter(d=>d.kind===kind).length,
  symbol:{Dockerfile:'cube',DockerCompose:'layers',KnowledgeBase:'book'}[kind]
}))
function topNav(){
  const active='class="on" aria-current="page"'
  return categories.map(({kind,count,symbol})=>
    `<button data-kind="${kind}" ${!workbench&&entries[id].kind===kind?active:''} onclick="selectKind('${kind}')">
      ${icon(symbol)}${kinds[kind]}<small>${count}</small></button>`
  ).join('')+`<button ${workbench?active:''} onclick="openWorkbench()">${icon('ai')}AI 工作台</button>`
}
function sideTree(){
  const kind=entries[id].kind
  return `<div class="tree-heading">资料目录<button title="全部折叠" aria-label="全部折叠" onclick="collapseGroups()">${icon('collapse')}</button></div>
    <div class="tree">${branch(navigation.dirs.get(kind),kind+'/')}</div>`
}
function selectKind(kind){
  const target=recent.find(i=>entries[i].kind===kind)??(kind==='KnowledgeBase'?byPath.get('KnowledgeBase/README.md'):null)
  go(target??entries.findIndex(d=>d.kind===kind))
  if(innerWidth<=780)toggleDirectory()
}
function handbook(){
  const path=entries[id].kind+'/README.md'
  if(byPath.has(path))go(byPath.get(path))
  else {openBox('分类手册',article(path));prepareArticles(m)}
}
function collapseGroups(){
  for(const group of document.querySelectorAll('#side .tree details[open]'))group.open=false
}
function branch(node,prefix='',attachments=false){
  function leaf(i){
    const file=attachments?entries[id].files[i]:entries[i]
    const name=file.path.split('/').pop()
    const text=file.kind==='DockerCompose'?name.replace(/^docker-compose-/,''):name
    return `<button title="${attr(file.path)}" class="leaf ${(attachments?selectedFile:id)===i?'on':''}"
      onclick="${attachments?'previewFile':'go'}(${i})">${icon('file')}<span>${esc(text)}</span>${attachments?(file.example?'<small>示例</small>':''):(stars.has(i)?'★':'')}</button>`
  }
  const groups=[...node.dirs].sort(([a],[b])=>a.localeCompare(b,'zh-CN',{numeric:true}))
  const html=groups.map(([label,child])=>{
    const path=prefix+label+'/'
    const count=!attachments&&!child.dirs.size&&child.items.length>1?`<small>${child.items.length}</small>`:''
    const active=!attachments&&entries[id].path.startsWith(path)
    return `<details data-group="${attr(path)}" ${attachments||openGroups.has(path)?'open':''}>
      <summary class="${active?'active':''}">${icon('folder')}<span title="${attr(label)}">${esc(label)}</span>${count}</summary>
      <div class="children">${branch(child,path,attachments)}</div></details>`
  }).join('')
  return html+node.items.map(leaf).join('')
}
$('side').addEventListener('toggle',event=>{
  const el=event.target
  if(!el.dataset.group||!el.isConnected)return
  if(el.open)openGroups.add(el.dataset.group)
  else openGroups.delete(el.dataset.group)
},true)
function route(){
  const params=new URLSearchParams(location.hash.slice(1))
  go(byPath.get(params.get('file'))??redis??0,Number(params.get('tab')),false)
}
window.addEventListener('hashchange',route)
function go(i,t=0,push=true){
  id=i;workbench=false;tab=availableTabs().has(t)?t:0
  editing=diff=false
  recent=[i,...recent.filter(x=>x!==i)]
  refs=[id]
  selectedFile=Math.max(0,entries[i].files?.findIndex(f=>f.example)??0)
  if(innerWidth<=1080)openAI=false
  let prefix=''
  for(const label of entries[i].path.split('/').slice(0,-1)){
    prefix+=label+'/'
    openGroups.add(prefix)
  }
  $('app').classList.remove('show');m.close()
  if(push)updateURL()
  render();$('view').scrollTop=0
  revealSelection()
}
function revealSelection(){
  const leaf=document.querySelector('#side .leaf.on')
  const list=$('side').querySelector('.tree')
  if(leaf){
    const y=leaf.getBoundingClientRect().top-list.getBoundingClientRect().top
    if(y<0||y+leaf.offsetHeight>list.clientHeight)list.scrollTop+=y-list.clientHeight*.4
  }
}
function toggleDirectory(){
  if($('app').classList.toggle('show'))revealSelection()
}
function updateURL(){
  const url='#'+new URLSearchParams({file:entries[id].path,tab})
  if(location.hash!==url)history.pushState(null,'',url)
}
function openWorkbench(){
  workbench=true;openAI=true;$('app').classList.remove('show');render()
}
function layout(){$('app').classList.toggle('closed',!openAI);$('app').classList.toggle('full',workbench)}
function closeAI(){openAI=false;workbench=false;render();revealSelection()}
function render(){
  layout()
  $('nav').innerHTML=topNav()
  const scroll=$('side').querySelector('.tree')?.scrollTop||0
  $('side').innerHTML=workbench?
    '<button class="main" onclick="resetChat()">＋ 新对话</button><hr><small>本次浏览的对话</small>'+
    historyList.map((x,i)=>'<button class="history" onclick="resume('+i+')">'+esc(x[0].q.slice(0,22))+'</button>').join('')+
    '<button onclick="historyList=[];resetChat()">清空历史</button>':
    `<div class="shortcuts"><button onclick="collection('我的收藏',[...stars])">${icon('star')}收藏<small>${stars.size}</small></button>
    <button onclick="collection('最近浏览',recent)">${icon('clock')}最近浏览</button></div>
    ${sideTree()}<footer><button onclick="handbook()">${icon('book')}分类手册<span class="sp"></span>↗</button></footer>`
  if(!workbench)$('side').querySelector('.tree').scrollTop=scroll
  view();drawChat()
}

function availableTabs(){
  const d=entries[id]
  const tabs=new Map([[0,isDoc(id)?'正文':d.services?'YAML 文件':'Dockerfile']])
  if(d.guide)tabs.set(1,d.services?'操作文档':'使用文档')
  if(d.issues?.length)tabs.set(2,d.services?'场景问题':'问题文档')
  if(d.files?.length||d.hidden)tabs.set(3,'关联文件')
  return tabs
}
function showTab(t){
  tab=t;editing=diff=false;updateURL();view()
}
function article(path,doc=docs[path]){
  return `<article class="markdown" data-path="${attr(path)}">${doc.html}</article>`
}
function view(){
  const d=entries[id]
  const source='https://github.com/selfkit/docker-compose/blob/main/site/_source/'+d.path.split('/').map(encodeURIComponent).join('/')
  const head=`<div class="row title">
      ${mark(id)}<h1>${esc(d.title)}</h1><span class="pill">${kinds[d.kind]}</span>
      <button title="收藏" aria-pressed="${stars.has(id)}" onclick="toggleStar(${id})">${icon('star',stars.has(id)?'#ffbc36':'none')}</button>
      <span class="sp"></span>
      ${openAI?'':`<button class="open-assistant" onclick="openAI=true;layout();view()">${icon('ai')}AI 助手</button>`}
    </div>
    <div class="row source"><a href="${attr(source)}" target="_blank" rel="noopener noreferrer">${esc(d.path)} ↗</a>
    ${isDoc(id)?download(body(id),name(id)):''}</div>`
  const tabs=isDoc(id)?'':`<div class="tabs">${[...availableTabs()].map(([n,t])=>`<button onclick="showTab(${n})" class="${n===tab?'on':''}">${t}</button>`).join('')}</div>`
  let content
  if(isDoc(id))content=article(d.path)
  else if(tab===1)content=article(d.guide,d.manual)
  else if(tab===2)content=d.issues.map(path=>article(path)).join('')
  else if(tab===3)content=attachments()
  else{
    const cmd=d.services?'docker compose -f '+name(id)+' config --quiet':'docker build -f Dockerfile .'
    content=codePanel()+`<section class="box"><div class="row"><h3>${icon('term')}　${d.services?'配置校验':'构建命令'}</h3><span class="sp"></span><button onclick="copyText(this)">${icon('copy')}复制</button></div><pre style="padding:0"><code>${esc(cmd)}</code></pre><small>请在文件所在目录执行。公开示例需先补齐本地依赖和参数。</small></section>`
  }
  $('view').innerHTML=head+tabs+content
  if(tab===3&&d.files.length)previewFile(selectedFile)
  prepareArticles($('view'))
}
function attachments(){
  const {files,hidden}=entries[id]
  const note=hidden?`<p class="note">另有 ${hidden} 项非本地或未公开依赖。</p>`:''
  if(!files.length)return note
  return `<div class="attachments"><div class="tree">${branch(tree(files),'',true)}</div><div id="preview"></div></div>`+note
}
function previewFile(i){
  selectedFile=i
  const f=entries[id].files[i]
  document.querySelectorAll('.attachments .leaf').forEach(el=>el.classList.toggle('on',el.title===f.path))
  $('preview').innerHTML=`<h3>${esc(f.path)}</h3><p>挂载来源　./${esc(f.mount||f.path)}</p><p>${f.targets.map(esc).join('<br>')}</p>`+
    (f.example?`<div class="editor"><div class="tools">示例内容<span class="sp"></span><button onclick="copyText(this)">复制</button></div><pre>${lines(f.example)}</pre></div><small>根据公开挂载路径编写，仅供参考，原配置未公开。</small>`:'<p class="note">本地目录或文件，公开仓库未附内容。</p>')
}
function prepareArticles(container){
  for(const a of container.querySelectorAll('.markdown')){
    const path=a.dataset.path
    if(path===entries[id].path){
      const first=a.querySelector(':scope>h1:first-child,:scope>h2:first-child,:scope>h3:first-child')
      if(first?.textContent===entries[id].title)first.remove()
    }
    const headings=[...a.querySelectorAll('h1,h2,h3,h4,h5,h6')]
    if(headings.length>1){
      const toc=document.createElement('details')
      toc.className='toc'
      toc.innerHTML='<summary>文章目录 · '+headings.length+'</summary>'
      for(const h of headings){
        const btn=document.createElement('button')
        btn.style.marginLeft=(Number(h.tagName[1])-1)*9+'px'
        btn.textContent=h.textContent
        btn.onclick=()=>{toc.open=false;h.scrollIntoView({block:'start'})}
        toc.append(btn)
      }
      a.prepend(toc)
    }
    for(const link of a.querySelectorAll('[data-doc]')){
      const url=new URL(link.dataset.doc,'https://local.invalid/'+path)
      const target=decodeURIComponent(url.pathname.slice(1))
      const entry=byPath.get(target)
      const issue=entries.findIndex(d=>d.issues?.includes(target))
      const guide=entries.findIndex(d=>d.guide===target)
      const heading=link.closest('h2')
      if(heading&&entry===id)heading.classList.add('current')
      link.onclick=event=>{
        event.preventDefault()
        if(target===path){
          const anchor=decodeURIComponent(url.hash.slice(1))
          const h=headings.find(h=>h.id===anchor||h.textContent===anchor)
          ;(h||a).scrollIntoView()
        }else if(entry!==undefined)go(entry)
        else if(entries[id].issues?.includes(target))go(id,2)
        else if(target===entries[id].guide)go(id,1)
        else if(issue>=0)go(issue,2)
        else if(guide>=0)go(guide,1)
        else if(docs[target]){openBox('参考文档',article(target));prepareArticles(m)}
        else openBox('关联资料','<p>当前公开版本未附此文件。</p>')
      }
    }
    for(const pre of a.querySelectorAll('pre')){
      const btn=document.createElement('button')
      btn.className='copy-code'
      btn.textContent='复制代码'
      btn.onclick=async()=>{try{await navigator.clipboard.writeText(pre.textContent);btn.textContent='已复制'}catch{btn.textContent='请手动复制'}}
      pre.before(btn)
    }

  }
}
function searchBox(){
  openBox('全局搜索','<p><input type="search" id="query" placeholder="服务、路径、端口或报错…" oninput="results()"></p><div id="hits"></div>')
  results();$('query').focus()
}
const index=entries.flatMap((d,i)=>{
  const rows=[[0,d.path,d.text]]
  if(d.guide)rows.push([1,d.guide,d.manual.text])
  for(const path of d.issues||[])rows.push([2,path,docs[path].text])
  for(const f of d.files||[])rows.push([3,f.path,[f.example,...f.targets].join(' ')])
  return rows.map(([t,path,text])=>({i,t,path,text,key:[d.title,path,text].join(' ').toLowerCase()}))
})
let hits=[]
function results(){
  const q=$('query').value.trim().toLowerCase(),terms=q.split(/\s+/)
  const seen=new Set()
  hits=index.filter(r=>q?terms.every(t=>r.key.includes(t)):r.t===0)
    .sort((a,b)=>a.key.indexOf(q)-b.key.indexOf(q))
    .filter(r=>{
      const k=r.t===3? r.i+':'+r.path:r.path
      if(seen.has(k))return false
      seen.add(k);return true
    })
  $('hits').innerHTML=hits.map(({i,t,path,text},n)=>{
    const pos=text.toLowerCase().indexOf(q)
    const desc=q&&pos>=0?text.slice(Math.max(pos-22,0),pos+50):path
    return `<button onclick="openHit(${n})">${mark(i)}<div>${esc(entries[i].title)} · ${[kinds[entries[i].kind],'使用说明','问题文档','关联文件'][t]}<small>${esc(desc)}</small></div></button>`
  }).join('')||'<p>未找到匹配资料</p>'
  $('hits').innerHTML+='<button class="blue" onclick="askSearch()">'+icon('ai')+'带到 AI 助手 →</button>'
}
function openHit(n){
  const {i,t,path}=hits[n],q=$('query').value.trim().toLowerCase()
  go(i,t)
  if(t===3)previewFile(entries[i].files.findIndex(f=>f.path===path))
  if(!q)return
  const walker=document.createTreeWalker($('view'),NodeFilter.SHOW_TEXT)
  while(walker.nextNode()){
    const node=walker.currentNode,pos=node.data.toLowerCase().indexOf(q)
    if(pos<0||!node.parentElement.closest('article,pre')||node.parentElement.closest('.toc'))continue
    const range=new Range()
    range.setStart(node,pos);range.setEnd(node,pos+q.length)
    const mark=document.createElement('mark')
    range.surroundContents(mark);mark.scrollIntoView({block:'center'});break
  }
}

function lines(s){return esc(s).split('\n').map((l,i)=>'<i>'+(i+1)+'</i>'+l.replace(/^([A-Z]+)( .*)$/,'<b>$1</b>$2').replace(/^(\s*[\w.-]+:)(.*)$/,'<b>$1</b><span>$2</span>').replace(/^(\s*- )(.*)$/,'$1<span>$2</span>')).join('\n')}
function compare(a,b){
let old=a.split('\n'),fresh=b.split('\n'),out=[],i=0,j=0
while(i<old.length||j<fresh.length){
if(old[i]===fresh[j]){out.push('  '+esc(old[i++]));j++}
else if(j===fresh.length||(i<old.length&&!fresh.includes(old[i],j)))out.push('<div class="minus">− '+esc(old[i++])+'</div>')
else out.push('<div class="plus">+ '+esc(fresh[j++])+'</div>')
}return out.map(l=>l.startsWith('<div')?l:'<div>'+l+'</div>').join('')
}
function download(s,n){return '<button data-filename="'+attr(n)+'" data-text="'+encodeURIComponent(s)+'" onclick="downloadText(this)">'+icon('down')+'<span>下载</span></button>'}
function downloadText(button){
  const a=document.createElement('a');
  a.download=button.dataset.filename;
  a.href=URL.createObjectURL(new Blob([decodeURIComponent(button.dataset.text)], {type:'text/plain;charset=utf-8'}));
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
function codePanel(){
let s=body(id),dirty=s!==entries[id].text
return `<div class="editor configuration"><div class="tools"><span class="filename">${icon('file')}${esc(name(id))}</span><span class="sp"></span>${editing?'<button onclick="editing=false;view()">完成编辑</button>':diff?'':`<button onclick="editing=true;view();$('editing').focus()">${icon('edit')}<span>编辑</span></button><button onclick="copyText(this)">${icon('copy')}<span>复制</span></button>${download(s,name(id))}`}</div>${editing?`<textarea id="editing" class="edit" spellcheck="false" rows="${Math.max(8,s.split('\n').length)}" oninput="changes[${id}]=this.value">${esc(s)}</textarea>`:'<pre>'+(diff?compare(entries[id].text,s):lines(s))+'</pre>'}</div>
<div class="row status"><small>${editing?'浏览器内编辑':dirty?'已修改 · 临时草稿':'公开示例 · '+s.split('\n').length+' 行'}</small><span class="sp"></span>${dirty&&!editing?'<button onclick="diff=!diff;view()">'+(diff?'返回草稿':'对比原文')+'</button><button onclick="delete changes['+id+'];diff=false;view()">恢复原文</button>':''}</div>`
}
function askSearch(){let s=$('query').value;m.close();openAI=true;layout();view();$('question').value=s;$('question').focus()}
function pickRefs(){openBox('引用资料',entries.map((d,i)=>'<label><input type="checkbox" '+(refs.includes(i)?'checked':'')+' onchange="this.checked?refs.push('+i+'):refs.splice(refs.indexOf('+i+'),1);drawRefs()"> '+esc(d.title)+' · '+esc(d.path)+'</label>').join('')+'<button class="main" onclick="m.close()">完成</button>')}
function drawRefs(){$('refs').innerHTML='<small>当前引用　'+refs.length+'</small><br>'+refs.map((i,k)=>'<button class="chip" onclick="refs.splice('+k+',1);drawRefs()">'+icon('file') +esc((isDoc(i)?entries[i].title:name(i)))+' ×</button>').join('')}
function resetChat(){stopJob();chat=[];$('question').value='';render()}
function resume(i){stopJob();chat=[historyList[i]];refs=[...chat[0].refs];$('app').classList.remove('show');drawChat()}
function drawChat(){
drawRefs()
let t=$('thread')
t.innerHTML=chat.map((x,i)=>'<div class="bubble">'+esc(x.q)+'</div><div class="answer">'+(x.yaml?'<div class="editor"><pre>'+esc(x.a)+'</pre></div>':esc(x.a))+'</div>'+(x.stopped?'<small>已停止 · 内容不完整</small>':x.done&&x.yaml?'<div class="row"><button onclick="review('+i+')">对比原文</button>'+download(x.a,'compose.yaml')+'</div><small>本机示例 · 未启用认证，未验证</small>':'')+'<div>'+x.refs.map(j=>'<button class="blue compact" onclick="go('+j+')">↗ '+esc(entries[j].title)+'</button>').join('')+'</div>').join('')||'<h3 class="intro">快捷提问</h3>'+['解释当前配置','生成 Redis 单机 YAML','排查启动失败','修改 Redis 端口并对比'].map((v,i)=>'<button class="suggest" onclick="ask('+i+')">'+icon(['book','file','term','edit'][i])+v+'<span class="sp"></span>↗</button>').join('')
if(chat.length)t.scrollTop=t.scrollHeight
$('modelInfo').textContent=(config?config.model+' · ':'')+'离线演示 · 不发送网络请求'
$('send').textContent=job?'停止':'发送 ↑'
}
function review(i){let x=chat[i];openBox('Redis 单机 · 草稿对比','<p>红色为移除，绿色为新增。生成示例未包含原配置挂载。</p><div class="editor"><pre>'+compare(entries[redis].text,x.a)+'</pre></div><p><button class="main" onclick="changes[redis]=chat['+i+'].a;go(redis)">应用到临时草稿</button></p>')}
function ask(n){if(job)return;openAI=true;layout();view();if(n===1||n===3)refs=[redis];drawRefs();$('question').value=['解释当前引用的配置或笔记','生成 Redis 单机 YAML，仅绑定本机 6380','启动失败，应该先检查什么？','把 Redis 端口改为 6380 并对比'][n];$('question').focus()}
function stopJob(){if(!job)return;job();job=null;chat.at(-1).stopped=true;drawChat()}
function send(){
if(job)return stopJob()
let q=$('question').value.trim();if(!q)return $('question').focus()
  const selected = [...refs]
  openBox('确认模拟请求','<p>只在本机模拟，不会联网。</p><pre>'+esc(q)+'</pre>'+selected.map(i=>'<details><summary>'+esc(entries[i].title)+'</summary><pre>'+esc(entries[i].text)+'</pre></details>').join('')+'<p><button class="main" id="confirm-send">开始模拟</button></p>')
  $('confirm-send').onclick = () => { m.close(); runSimulation(q, selected) }
}
function runSimulation(q, selected){
$('question').value=''
let yaml=/redis/i.test(q)&&/生成|修改|改为/.test(q)&&selected.includes(redis)
let a=yaml?draft:!selected.length?'未选择资料，请添加引用。':/启动失败/.test(q)?'先在完整项目目录检查 docker compose -f 文件名 config -q，再查看对应服务日志和端口占用。\n'+entries[selected[0]].desc:/生成|修改/.test(q)?'离线原型仅提供 Redis 单机生成示例。请引用 Redis 单机并输入「生成 Redis 单机 YAML」。':selected.map(i=>entries[i].title+' · '+entries[i].desc).join('\n\n')
let x={q,a:'',refs:selected,yaml};chat.push(x)
job = dockMockStream.run(config?.protocol || 'openai', a, {
    text: chunk => { x.a += chunk; drawChat() },
    done: () => { job=null; x.done=true; historyList.unshift(x); if(workbench)render();else drawChat() }
  })
drawChat()
}
document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(!m.open)searchBox()}if(e.key==='Enter'&&!e.isComposing&&!e.shiftKey&&e.target===$('question')&&!job){e.preventDefault();send()}if(e.target===$('query')&&e.key==='Enter'){e.preventDefault();$('hits').querySelector('button').click()}})
route()
