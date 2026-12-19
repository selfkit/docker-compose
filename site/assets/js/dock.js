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
const profileKey='compose-hub:profiles:v1'
const historyKey=uid=>'compose-hub:chats:'+uid
let profiles=[],config,historyList=[],chat=[],storageWarning=''
const histories=new Map()

function storeProfiles(){
  // Never write credentials to localStorage. Bind a session key to its exact destination.
  const saved=profiles.map(({key,remember,...profile})=>profile)
  const secrets=profiles.filter(p=>p.key&&p.remember).map(({uid,url,protocol,key})=>({uid,url,protocol,key}))
  try{
    if(secrets.length)sessionStorage.setItem(sessionKey,JSON.stringify(secrets))
    else sessionStorage.removeItem(sessionKey)
    localStorage.setItem(profileKey,JSON.stringify({active:config?.uid,profiles:saved}))
  }catch{storageWarning='无法保存连接，请检查浏览器存储权限。'}
}

function loadProfiles(){
  try{
    const saved=JSON.parse(localStorage.getItem(profileKey)||'{"profiles":[]}')
    const secrets=JSON.parse(sessionStorage.getItem(sessionKey)||'[]')
    if(secrets.version===1){
      checkBackup(secrets)
      config={...secrets,uid:crypto.randomUUID(),name:secrets.model}
      profiles=[config]
      storeProfiles()
      return
    }
    for(const p of saved.profiles){
      checkBackup(p)
      const secret=secrets.find(s=>s.uid===p.uid&&s.url===p.url&&s.protocol===p.protocol)
      profiles.push({...p,remember:!!secret,key:secret?.key||''})
    }
    config=profiles.find(p=>p.uid===saved.active)
  }catch{storageWarning='无法恢复本机连接，请重新配置。'}
}

function loadChats(){
  historyList=[]
  if(config){
    if(!histories.has(config.uid)){
      try{
        const list=JSON.parse(localStorage.getItem(historyKey(config.uid))||'[]')
        histories.set(config.uid,list)
      }catch{storageWarning='无法读取此连接的本机对话。'}
    }
    historyList=histories.get(config.uid)||[]
  }
  chat=historyList[0]||[]
}
function persistChats(){
  if(!config)return
  histories.set(config.uid,historyList)
  try{
    if(historyList.length&&config.keepHistory!==false)
      localStorage.setItem(historyKey(config.uid),JSON.stringify(historyList))
    else localStorage.removeItem(historyKey(config.uid))
    storageWarning=''
  }catch{storageWarning='本机历史写入失败，请检查剩余空间或存储权限。'}
}
loadProfiles()
loadChats()

function switchProfile(uid){
  if(uid==='new'){settings(false,true);drawConnections();return}
  stopJob()
  config=profiles.find(p=>p.uid===uid)
  storeProfiles()
  loadChats()
  refs=[id]
  render()
  if(config&&!config.key)settings(true)
}
function drawConnections(){
  $('connection').textContent=config?.key?'设置':'未配置'
  const list=$('profileSelect')
  list.hidden=!profiles.length
  list.innerHTML=profiles.map(p=>`<option value="${attr(p.uid)}">${esc(p.name)} · ${esc(p.model)}</option>`).join('')+
    '<option value="new">＋ 新增连接</option>'
  if(config)list.value=config.uid
  $('storageWarning').textContent=storageWarning
}

function save(c){
  const previous=config
  if(!c){
    if(!config||!confirm('删除当前连接及它的所有本机对话？'))return
    stopJob()
    historyList=[]
    persistChats()
    histories.delete(config.uid)
    profiles=profiles.filter(p=>p!==config)
    config=profiles[0]
  }else{
    stopJob()
    const create=$('apiForm').dataset.new==='true'||!config||config.protocol!==c.protocol||config.url!==c.url
    if(create){
      config={uid:crypto.randomUUID()}
      profiles.push(config)
    }
    Object.assign(config,c)
  }
  m.close()
  if(previous!==config){
    loadChats()
    if(previous)refs=[id]
  }else persistChats()
  storeProfiles()
  if(workbench)render()
  else drawChat()
  $('question').focus()
}
function clearChats(){
  if(!historyList.length||!confirm('清空当前连接的全部对话和引用快照？'))return
  stopJob()
  historyList=[]
  persistChats()
  resetChat()
}
function removeChat(i){
  if(!confirm('删除这段对话及其引用快照？'))return
  if(chat===historyList[i]){stopJob();chat=[]}
  historyList.splice(i,1)
  persistChats()
  render()
}

function settings(required=false,adding=false){
  const current=adding?null:config
  openBox(required?'请先配置 AI 连接':adding?'新增连接':'AI 连接设置',`
    <form id="apiForm" data-new="${!current}" novalidate autocomplete="off">
      <p class="muted">浏览器直连服务商，需允许跨域请求。测试和对话可能产生费用。只使用自己的受限密钥，并核对请求地址。</p>
      <div class="row"><label class="sp">连接名称<input id="profileName" placeholder="例如 工作 / 本地" maxlength="60"></label>
      ${current?'<button type="button" class="blue" onclick="settings(false,true)">＋ 新增连接</button>':''}</div>
      <label>接口协议<select id="protocol" onchange="preset()"><option value="openai">OpenAI · Chat Completions</option><option value="claude">Claude · Messages</option></select></label>
      <label>API 地址<input id="endpoint" type="url" required oninput="$('key').value='';$('withKey').checked=false;preview()"></label>
      <small id="payload"></small>
      <label>模型 ID<input id="model" required placeholder="填写服务商提供的模型名称" oninput="preview()"></label>
      <label>API Key<input type="password" required id="key" autocomplete="off" placeholder="无需 Bearer 前缀" oninput="preview()"></label>
      <label><input type="checkbox" id="remember"> 本标签页刷新后保留连接和密钥（明文 sessionStorage）</label>
      <label><input type="checkbox" id="keepHistory"> 在本机保存对话和引用原文（含草稿）。取消后移除本机历史副本。</label>
      <section class="backup">
        <div class="row"><b>配置备份</b><span class="sp"></span>
        <input hidden type="file" id="backupFile" accept=".json,application/json" onchange="importConfig(this)">
        <button type="button" onclick="$('backupFile').click()">导入 JSON</button>
        <button type="button" onclick="exportConfig()">导出 JSON</button></div>
        <label><input id="withKey" type="checkbox"> 导出时包含明文 API Key，请勿分享</label>
        <small id="backupStatus" role="status">导入仅回填表单，请核对地址后保存。</small>
      </section>
      <p class="muted">发送时会附带当前引用（含编辑草稿）和本次对话历史。更换地址或协议会另存为新连接。</p>
      <div class="row"><button type="button" id="deleteProfile" onclick="save()">删除连接</button><span class="sp"></span><button type="button" id="test" onclick="testStream()">测试连接</button><button class="main">保存连接</button></div>
      <div id="result" role="status"></div>
    </form>`)
  $('protocol').value=current?.protocol||'openai'
  preset(current)
  $('profileName').value=current?.name||''
  $('deleteProfile').hidden=!current
  $('keepHistory').checked=current?.keepHistory!==false
  $('remember').checked=!!current?.remember
  $('apiForm').onsubmit=e=>{e.preventDefault();if(valid())save({...formConfig(),name:$('profileName').value.trim()||new URL($('endpoint').value).host,
    remember:$('remember').checked,keepHistory:$('keepHistory').checked})}
}
function formConfig(){
  return {version:1,protocol:$('protocol').value,url:$('endpoint').value.trim(),model:$('model').value.trim(),key:$('key').value.trim()}
}
function checkBackup(c){
  if(c?.version!==1 || !['openai','claude'].includes(c.protocol))throw Error('不支持的配置版本或协议')
  if(typeof c.url!=='string'||!URL.canParse(c.url))throw Error('请填写有效的 API 地址')
  aiClient.endpoint(c.protocol,c.url)
  if(typeof c.model!=='string'||!c.model.trim())throw Error('缺少模型 ID')
  if(c.name!==undefined&&typeof c.name!=='string')throw Error('连接名称须为文本')
  if(c.key!==undefined&&(typeof c.key!=='string'||!c.key.trim()||/[\r\n]/.test(c.key)))throw Error('请填写有效的 API Key')
}
function exportConfig(){
const c=formConfig()
if($('profileName').value.trim())c.name=$('profileName').value.trim()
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
$('profileName').value=c.name||''
$('remember').checked=false
$('apiForm').dataset.new='true'
$('deleteProfile').hidden=true
preset(c)
$('withKey').checked=false
status.textContent='已载入表单，'+(c.key?'包含 Key。':'请补填 Key。')+'核对地址后将另存为新连接。'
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
  database:'M4 6a8 3 0 1 0 16 0 8 3 0 1 0-16 0v12a8 3 0 0 0 16 0V6M4 12a8 3 0 0 0 16 0',
  workflow:'M2 10h6v5H2zM16 3h6v5h-6zM16 16h6v5h-6zM8 12.5c5 0 3-7 8-7M8 12.5c5 0 3 6 8 6',
  window:'M3 4h18v16H3zM3 9h18M9 9v11',
  java:'M4 9h13v8q0 4-4 4H8q-4 0-4-4zM17 10h2a3 3 0 0 1 0 6h-2M6 3v2m4-2v2m4-2v2',
  network:'M8 3h8v6H8zM2 16h8v5H2zM14 16h8v5h-8zM12 9v3M6 16v-4h12v4',
  folder:'M3 6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
  collapse:'M6 3l6 6 6-6M6 21l6-6 6 6',
  clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',down:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',edit:'M3 21l5-1L21 7l-4-4L4 16zM14 6l4 4',moon:'M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z',term:'M4 6l6 6-6 6m9 0h7',file:'M5 2h9l5 5v15H5zM14 2v6h5M9 13h6m-6 4h4',layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5'})
$('searchBtn').innerHTML=icon('search')+'<span>搜索用途、配置、报错</span><span class="sp"></span><kbd>⌘ K</kbd>'
$('theme').innerHTML=icon('moon');$('gear').insertAdjacentHTML('afterbegin',icon('gear'));$('spark').innerHTML=icon('ai')
const entries=catalog.entries, docs=catalog.docs
const kinds={Dockerfile:'Dockerfile',DockerCompose:'Docker Compose',KnowledgeBase:'知识库'}
const attr=s=>esc(s).replaceAll('"','&quot;')
const byPath=new Map(entries.map((d,i)=>[d.path,i]))
const redis=byPath.get('DockerCompose/redis/docker-compose-redis.yml')
const name=i=>entries[i].path.split('/').pop()
const isDoc=i=>entries[i].kind==='KnowledgeBase'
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
  const file=d.path.split('/').pop()
  const rules=sections[d.path.split('/').at(-2)]
  const key=file.replace(/^docker-compose-/,'').replace(/\.ya?ml$/,'')
  const template=document.createElement('template')
  template.innerHTML=page.html
  if(!d.services)return {html:page.html,text:template.content.textContent}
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
  if(d.guide)d.manual=guideFor(d)
  if(isDoc(i))d.text=docs[d.path].text
  d.title=d.title.replaceAll('`','')
}
const starKey='compose-dock:stars:v2'
const browseKey='compose-hub:browse'
let browse='purpose'
const openGroups=new Set(),stars=new Set()
try{
  if(localStorage.getItem(browseKey)==='directory')browse='directory'
  for(const path of JSON.parse(localStorage.getItem(starKey)||'[]')){
    if(byPath.has(path))stars.add(byPath.get(path))
  }
}catch{/* Storage disabled */}
let id=redis??0,workbench=false,tab=0,editing=false,diff=false,refs=[id],recent=[],changes={},job,openAI=innerWidth>1080,selectedFile=0
const body=i=>changes[i]??entries[i].text
function toggleStar(i){
  stars.has(i)?stars.delete(i):stars.add(i)
  try{localStorage.setItem(starKey,JSON.stringify([...stars].map(i=>entries[i].path)))}catch{}
  render()
}
const topicIcons=new Map([
  ['数据存储','database'],['AI 与推理','ai'],['开发与运维','term'],['自动化与消息','workflow'],
  ['数据处理','layers'],['网络与网关','network'],['协作与工具','window'],
  ['应用运行环境','java'],['基础环境','term'],['网站与工具','window']
])
const colors=['#2870cf','#087e75','#6559bc','#246b99','#ae5925','#137f91']
function mark(i){
  if(entries[i].path.startsWith('DockerCompose/redis/'))return '<span class="mark redis"><svg viewBox="0 0 32 32"><path fill="#d4232a" d="M1 17h30v7l-15 7-15-7z"/><path fill="#ff534c" stroke="white" d="M1 20l15-7 15 7-15 7zM1 15l15-7 15 7-15 7zM1 10l15-7 15 7-15 7z"/><path fill="white" d="M8 10l5-2 5 2-5 2zM18 8l4-1 2 2-4 1z"/></svg></span>'
  if(isDoc(i))return icon('file')
  const d=entries[i],symbol=topicIcons.get(d.category)||'cube'
  const color=d.groupName==='Node-RED'?'#b42c36':colors[(d.groupName.codePointAt(0)+d.groupName.length)%colors.length]
  return `<span class="mark" style="background:${color}">${icon(symbol)}</span>`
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
const manualRoot='KnowledgeBase/实战手册/'
const manualHome=manualRoot+'README.md'
// Only the sidebar groups legacy notes. URLs, stars and chat references keep the source path.
function navigationPath(d){
  if(d.kind!=='KnowledgeBase')return d.path
  return d.path.startsWith(manualRoot)?d.path.replace(manualRoot,'KnowledgeBase/'):
    d.path.replace('KnowledgeBase/','KnowledgeBase/原始笔记/')
}
const navigation=tree(entries.map(d=>({path:navigationPath(d)})))
const folderOf=d=>d.path.slice(0,d.path.lastIndexOf('/'))
const topicKey=d=>'@'+d.kind+'/'+d.category
const folders=new Map()
for(const [i,d] of entries.entries()){
  if(isDoc(i))continue
  const folder=folderOf(d)
  if(!folders.has(folder))folders.set(folder,[])
  folders.get(folder).push(i)
  openGroups.add(topicKey(d))
}
for(const group of folders.values())group.sort((a,b)=>entries[a].order-entries[b].order)
function purposeTree(kind){
  const groups=[...folders.values()].filter(([i])=>entries[i].kind===kind)
  groups.sort(([a],[b])=>entries[a].groupName.localeCompare(entries[b].groupName,'zh-CN',{numeric:true}))
  const topics=new Map()
  for(const group of groups){
    const label=entries[group[0]].category
    if(!topics.has(label))topics.set(label,[])
    topics.get(label).push(group)
  }
  // Newly authored categories work without adding a matching icon or menu item.
  const labels=new Set([...topicIcons.keys(),...topics.keys()])
  return [...labels].filter(label=>topics.has(label)).map(label=>{
    const rows=topics.get(label),key=topicKey(entries[rows[0][0]])
    return `<details data-group="${attr(key)}" ${openGroups.has(key)?'open':''}>
      <summary><span>${esc(label)}</span><small>${rows.length}</small></summary>
      ${rows.map(purposeRow).join('')}</details>`
  }).join('')
}
function purposeRow(group){
  const i=recent.find(n=>group.includes(n))??group[0],d=entries[i]
  const path=folderOf(d),caption=d.services?d.summary:path.slice(d.kind.length+1)
  return `<button class="leaf ${i===id?'on':''}" title="${attr([path,d.summary].filter(Boolean).join(' · '))}" onclick="go(${i})">
    ${mark(i)}<span>${esc(d.groupName)}${caption&&caption!==d.groupName?`<small>${esc(caption)}</small>`:''}</span>
    ${group.some(n=>stars.has(n))?'★':''}${group.length>1?`<small title="${group.length} 份配置">${group.length}</small>`:''}</button>`
}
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
  const kind=entries[id].kind,purpose=!isDoc(id)&&browse==='purpose'
  const switcher=isDoc(id)?'资料目录':`<div class="browse" role="group" aria-label="浏览方式">
    <button aria-pressed="${purpose}" onclick="setBrowse('purpose')">按用途</button>
    <button aria-pressed="${!purpose}" onclick="setBrowse('directory')">按目录</button></div>`
  return `<div class="tree-heading">${switcher}<button title="全部折叠" aria-label="全部折叠" onclick="collapseGroups()">${icon('collapse')}</button></div>
    <div class="tree${purpose?' purpose':''}">${purpose?purposeTree(kind):branch(navigation.dirs.get(kind),kind+'/')}</div>`
}
function setBrowse(mode){
  if(mode===browse)return
  browse=mode
  try{localStorage.setItem(browseKey,mode)}catch{}
  expandSelection()
  renderSide()
  revealSelection()
}
function selectKind(kind){
  const target=recent.find(i=>entries[i].kind===kind)??(kind==='KnowledgeBase'?byPath.get(manualHome):null)
  go(target??entries.findIndex(d=>d.kind===kind))
  if(innerWidth<=780)toggleDirectory()
}
function handbook(){
  const path=isDoc(id)?manualHome:entries[id].kind+'/README.md'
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
    let text=file.kind==='DockerCompose'?name.replace(/^docker-compose-/,''):name
    if(file.kind==='KnowledgeBase')text=name==='README.md'?file.title:name.replace(/\.md$/,'')
    return `<button title="${attr(file.path)}" class="leaf ${(attachments?selectedFile:id)===i?'on':''}"
      onclick="${attachments?'previewFile':'go'}(${i})">${icon('file')}<span>${esc(text)}</span>${attachments?(file.example?'<small>示例</small>':''):(stars.has(i)?'★':'')}</button>`
  }
  const groups=[...node.dirs].sort(([a],[b])=>Number(a==='原始笔记')-Number(b==='原始笔记')||a.localeCompare(b,'zh-CN',{numeric:true}))
  const html=groups.map(([label,child])=>{
    const path=prefix+label+'/'
    const count=!attachments&&!child.dirs.size&&child.items.length>1?`<small>${child.items.length}</small>`:''
    const active=!attachments&&navigationPath(entries[id]).startsWith(path)
    return `<details data-group="${attr(path)}" ${attachments||openGroups.has(path)?'open':''}>
      <summary class="${active?'active':''}">${icon('folder')}<span title="${attr(label)}">${esc(label)}</span>${count}</summary>
      <div class="children">${branch(child,path,attachments)}</div></details>`
  }).join('')
  const files=node.items.map(leaf).join('')
  return prefix==='KnowledgeBase/'?files+html:html+files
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
  expandSelection()
  $('app').classList.remove('show');m.close()
  if(push)updateURL()
  render();$('view').scrollTop=0
  revealSelection()
}
function expandSelection(){
  if(!isDoc(id)&&browse==='purpose'){
    openGroups.add(topicKey(entries[id]))
    return
  }
  let prefix=''
  for(const label of navigationPath(entries[id]).split('/').slice(0,-1)){
    prefix+=label+'/'
    openGroups.add(prefix)
  }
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
  renderSide()
  view();drawChat()
}
function renderSide(){
  const scroll=$('side').querySelector('.tree')?.scrollTop||0
  $('side').innerHTML=workbench?
    '<button class="main" onclick="resetChat()">＋ 新对话</button><hr><small>当前连接的对话</small>'+
    historyList.map((x,i)=>`<div class="history-item"><button class="history ${x===chat?'on':''}" onclick="resume(${i})">${esc(x[0].q.slice(0,32))}</button><button aria-label="删除对话" onclick="removeChat(${i})">×</button></div>`).join('')+
    (historyList.length?'<button onclick="clearChats()">清空历史</button>':''):
    `<div class="shortcuts"><button onclick="collection('我的收藏',[...stars])">${icon('star')}收藏<small>${stars.size}</small></button>
    <button onclick="collection('最近浏览',recent)">${icon('clock')}最近浏览</button></div>
    ${sideTree()}<footer><button onclick="handbook()">${icon('book')}分类手册<span class="sp"></span>↗</button></footer>`
  if(!workbench)$('side').querySelector('.tree').scrollTop=scroll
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
function overview(d){
  const group=folders.get(folderOf(d))
  const variants=group.length===1?'':`<div class="variants" role="group" aria-label="切换配置">${group.map(i=>
    `<button title="${attr(name(i))}" aria-pressed="${i===id}" onclick="go(${i},tab)">${esc(entries[i].variant)}</button>`
  ).join('')}</div>`
  const description=d.description||d.summary
  const info=`${variants}${description?`<p class="description">${esc(description)}</p>`:''}`
  if(editing||body(id)!==d.text)return info
  function fact(symbol,label,values){
    if(!values.length)return ''
    const lead=`${icon(symbol)}<span>${label}</span> <b>${esc(values[0])}</b>`
    if(values.length===1)return `<span>${lead}</span>`
    return `<details><summary>${lead} <em>+${values.length-1}</em></summary>
      <div>${values.slice(1).map(value=>esc(value)).join('<br>')}</div></details>`
  }
  const images=fact('cube',d.services?'镜像':'基础镜像',d.images)
  const ports=fact('network',d.services?'端口':'声明端口',d.ports)
  const services=d.services?`<span>${icon('layers')}服务 <b>${d.services.length}</b></span>`:''
  const mount=d.mounts===1&&d.files.length===1?'./'+(d.files[0].mount||d.files[0].path):String(d.mounts)
  const mounts=d.mounts?fact('folder','挂载',[mount]):''
  return info+`<div class="facts">${images}${ports}${services}${mounts}</div>`
}
function view(){
  const d=entries[id]
  const source='https://github.com/selfkit/docker-compose/blob/main/site/_source/'+d.path.split('/').map(encodeURIComponent).join('/')
  const sourceLink=`<a href="${attr(source)}" title="${attr(d.path)}" target="_blank" rel="noopener noreferrer"><bdi><span>${esc(folderOf(d))}/</span>${esc(name(id))} ↗</bdi></a>`
  const head=`<div class="row title">
      ${mark(id)}<h1>${esc(d.groupName||d.title)}</h1><span class="pill">${esc(d.category||kinds[d.kind])}</span>
      <button title="收藏" aria-pressed="${stars.has(id)}" onclick="toggleStar(${id})">${icon('star',stars.has(id)?'#ffbc36':'none')}</button>
      <span class="sp"></span>
      ${openAI?'':`<button class="open-assistant" onclick="openAI=true;layout();view()">${icon('ai')}AI 助手</button>`}
    </div>
    ${isDoc(id)?`<div class="row source">${sourceLink}${download(body(id),name(id))}</div>`:overview(d)}
    ${tab?`<div class="row source">${sourceLink}</div>`:''}`
  const tabs=isDoc(id)?'':`<div class="tabs">${[...availableTabs()].map(([n,t])=>`<button onclick="showTab(${n})" class="${n===tab?'on':''}">${t}</button>`).join('')}</div>`
  let content
  if(isDoc(id)){
    const note=d.path.startsWith(manualRoot)?'':'<p class="note">原始笔记 · 命令与处理结果保留记录时的环境，请先核对版本和适用条件。<button class="blue" onclick="handbook()">返回实战手册</button></p>'
    content=note+article(d.path)
  }
  else if(tab===1)content=article(d.guide,d.manual)
  else if(tab===2)content=d.issues.map(path=>article(path)).join('')
  else if(tab===3)content=attachments()
  else{
    const cmd=d.services?'docker compose -f '+name(id)+' config --quiet':'docker build -f Dockerfile .'
    content=codePanel(sourceLink)+`<section class="box"><div class="row"><h3>${icon('term')}　${d.services?'配置校验':'构建命令'}</h3><span class="sp"></span><button onclick="copyText(this)">${icon('copy')}复制</button></div><pre style="padding:0"><code>${esc(cmd)}</code></pre><small>请在文件所在目录执行。公开示例需先补齐本地依赖和参数。</small></section>`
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
      const guide=folders.get(target.slice(0,target.lastIndexOf('/')))?.[0]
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
        else if(guide!==undefined&&entries[guide].guide===target)go(guide,1)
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
  const rows=[[0,d.path,[d.category,d.summary,d.description,d.text].filter(Boolean).join('\n')]]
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
    const type=isDoc(i)?(path.startsWith(manualRoot)?'实战手册':'原始笔记'):kinds[entries[i].kind]
    return `<button onclick="openHit(${n})">${mark(i)}<div>${esc(entries[i].title)} · ${[type,'使用说明','问题文档','关联文件'][t]}<small>${esc(desc)}</small></div></button>`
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
    if(pos<0||!node.parentElement.closest('article,pre,.description,.title,.variants')||node.parentElement.closest('.toc'))continue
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
function codePanel(sourceLink){
let s=body(id),dirty=s!==entries[id].text
return `<div class="editor configuration"><div class="tools"><span class="filename">${icon('file')}${sourceLink}</span><span class="sp"></span>${editing?'<button onclick="editing=false;view()">完成编辑</button>':diff?'':`<button onclick="editing=true;view();$('editing').focus()">${icon('edit')}<span>编辑</span></button><button onclick="copyText(this)">${icon('copy')}<span>复制</span></button>${download(s,name(id))}`}</div>${editing?`<textarea id="editing" class="edit" spellcheck="false" rows="${Math.max(8,s.split('\n').length)}" oninput="changes[${id}]=this.value">${esc(s)}</textarea>`:'<pre>'+(diff?compare(entries[id].text,s):lines(s))+'</pre>'}</div>
<div class="row status"><small>${editing?'浏览器内编辑':dirty?'已修改 · 临时草稿':'公开示例 · '+s.split('\n').length+' 行'}</small><span class="sp"></span>${dirty&&!editing?'<button onclick="diff=!diff;view()">'+(diff?'返回草稿':'对比原文')+'</button><button onclick="delete changes['+id+'];diff=false;view()">恢复原文</button>':''}</div>`
}
function askSearch(){let s=$('query').value;m.close();openAI=true;layout();view();$('question').value=s;$('question').focus()}
function pickRefs(){openBox('引用资料',entries.map((d,i)=>'<label><input type="checkbox" '+(refs.includes(i)?'checked':'')+' onchange="this.checked?refs.push('+i+'):refs.splice(refs.indexOf('+i+'),1);drawRefs()"> '+esc(d.title)+' · '+esc(d.path)+'</label>').join('')+'<button class="main" onclick="m.close()">完成</button>')}
function drawRefs(){$('refs').innerHTML='<small>当前引用　'+refs.length+'</small><br>'+refs.map((i,k)=>'<button class="chip" onclick="refs.splice('+k+',1);drawRefs()">'+icon('file') +esc((isDoc(i)?entries[i].title:name(i)))+' ×</button>').join('')}
function resetChat(){
  stopJob();chat=[];refs=[id];$('question').value=''
  $('app').classList.remove('show');render()
}
function resume(i){
  stopJob();chat=historyList[i];refs=chat.at(-1).refs.map(path=>byPath.get(path)).filter(j=>j!==undefined)
  $('question').value='';$('app').classList.remove('show');render()
}
function suggestions(){
  const doc=isDoc(id)
  return (config?.key?'':'<div class="connect"><b>请先配置 AI 连接</b><p>使用自己的 API 地址、模型和密钥，或导入已有配置。</p><button class="main" onclick="settings(true)">配置连接</button></div>')+
    '<h3 class="intro">快捷提问</h3>'+
    [doc?'总结当前文档':'解释当前配置',doc?'整理操作步骤':'生成最小可用示例','排查启动失败',doc?'列出注意事项':'检查并优化配置'].map((v,i)=>
      '<button class="suggest" onclick="ask('+i+')">'+icon(['book','file','term','edit'][i])+v+'<span class="sp"></span>↗</button>').join('')
}
function ask(n){
  if(job)return
  const q=$('question')
  q.value=['解释当前引用的资料，说明关键参数和用途。',isDoc(id)?'根据文档整理操作步骤和验证方法。':'根据引用的配置生成最小可用示例，用代码块给出完整文件并说明依赖。','启动失败，应该先检查什么？请给出排查命令。',isDoc(id)?'列出容易遗漏的前提条件和注意事项。':'检查引用配置的问题，用代码块给出完整修改版本并解释改动。'][n]
  if(!config?.key)return settings(true)
  q.focus()
}
const answerBlocks=new WeakMap()
HubMarkdown.md.renderer.rules.fence=(tokens,index,options,env)=>{
  const token=tokens[index]
  const lang=token.info.trim().split(/\s+/)[0].toLowerCase()
  const n=env.blocks.push(token.content)-1
  const yaml=/^ya?ml$/.test(lang)
  const target=env.turn.refs.length===1?entries[byPath.get(env.turn.refs[0])]?.kind:null
  const compareButton=yaml&&target==='DockerCompose'||lang==='dockerfile'&&target==='Dockerfile'
  const filename=yaml?'compose.yaml':lang==='dockerfile'?'Dockerfile':'snippet.txt'
  return '<div class="editor"><div class="tools">'+esc(lang||'代码')+'<span class="sp"></span>'+
    (compareButton?`<button onclick="review(${env.i},${n})">对比草稿</button>`:'')+
    '<button onclick="copyText(this)">复制</button>'+download(token.content,filename)+
    '</div><pre><code>'+HubMarkdown.highlight(token.content,lang)+'</code></pre></div>'
}
function answerHTML(x,i){
  const citations=x.refs.map(path=>{
    const j=byPath.get(path)
    return j===undefined?'<small>'+esc(path)+'</small>':`<button class="blue compact" onclick="go(${j})">↗ ${esc(entries[j].title)}</button>`
  }).join('')
  let html='<div class="bubble">'+esc(x.q)+'</div>'+citations
  if(x.done){
    const blocks=[]
    html+='<div class="answer markdown">'+HubMarkdown.md.render(x.a,{turn:x,i,blocks})+'</div>'
    answerBlocks.set(x,blocks)
  }else html+='<div class="answer">'+esc(x.a||(!x.error?'等待模型回复…':''))+'</div>'
  if(x.error)html+='<p class="chat-error">'+esc(x.error)+'</p>'
  if(x.a)html+='<button class="compact muted" onclick="copyAnswer(this,'+i+')">复制回复</button>'
  if(!job&&i===chat.length-1)html+='<button class="compact blue" onclick="retry()">'+(x.done?'重新生成':'重试')+'</button>'
  return html
}
async function copyAnswer(button,i){
  try{await navigator.clipboard.writeText(chat[i].a);button.textContent='已复制'}
  catch{button.textContent='请手动选择复制'}
}
function review(i,n){
  const turn=chat[i],target=byPath.get(turn.refs[0]),code=answerBlocks.get(turn)[n]
  openBox('对比草稿','<p>'+esc(entries[target].path)+' · 红色为移除，绿色为新增</p><div class="editor"><pre>'+compare(body(target),code)+'</pre></div><p>请检查生成内容，应用后仅替换浏览器内的临时草稿。</p><button class="main" id="applyDraft">应用到临时草稿</button>')
  $('applyDraft').onclick=()=>{changes[target]=code;go(target)}
}
function drawChat(){
  drawRefs()
  const t=$('thread')
  t.innerHTML=chat.length?chat.map(answerHTML).join(''):suggestions()
  t.scrollTop=t.scrollHeight
  drawConnections()
  $('modelInfo').textContent=config?.key?new URL(config.url).host+' · '+(config.keepHistory===false?'仅本次浏览':'历史保存在本机'):'请先配置 AI 连接'
  $('send').textContent=job?'停止':'发送 ↑'
}
function stopJob(){
  if(!job)return
  job.abort();job=null
  chat.at(-1).error='已停止生成，回复可能不完整'
  persistChats()
  drawChat()
}
function send(){
  if(job)return stopJob()
  if(!config?.key)return settings(true)
  const q=$('question').value.trim()
  if(!q)return $('question').focus()
  const files=refs.map(j=>({path:entries[j].path,text:body(j)}))
  $('question').value=''
  runTurn(aiHistory.turn(chat,q,files))
}
function retry(){
  if(job)return
  if(!config?.key)return settings(true)
  const {q,files,refs}=chat.pop()
  runTurn({q,files,refs,a:''})
}
async function runTurn(turn){
  const c=config,controller=new AbortController()
  const messages=aiHistory.messages(chat,turn)
  job=controller
  chat.push(turn)
  const position=historyList.indexOf(chat)
  if(position>=0)historyList.splice(position,1)
  historyList.unshift(chat)
  if(workbench)render()
  else drawChat()
  try{
    await aiClient.request(c,messages,chunk=>{
      if(controller.signal.aborted)return
      turn.a+=chunk
      const t=$('thread'),follow=t.scrollHeight-t.scrollTop-t.clientHeight<48
      t.querySelector('.answer:last-of-type').textContent=turn.a
      if(follow)t.scrollTop=t.scrollHeight
    },controller.signal)
    if(controller.signal.aborted)return
    turn.done=true
  }catch(error){
    if(!controller.signal.aborted)turn.error=errorText(error,c)
  }finally{
    if(job===controller){job=null;persistChats();drawChat()}
  }
}
document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(!m.open)searchBox()}if(e.key==='Enter'&&!e.isComposing&&!e.shiftKey&&e.target===$('question')&&!job){e.preventDefault();send()}if(e.target===$('query')&&e.key==='Enter'){e.preventDefault();$('hits').querySelector('button').click()}})
route()
