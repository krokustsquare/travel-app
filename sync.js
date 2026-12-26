'use strict';
// Optional Google Sheets sync. Only the selected trip is transferred; authorization tokens are memory-only.
const SYNC_SCOPE='https://www.googleapis.com/auth/drive.file', SYNC_KEY='little-journey-sync-v1', SYNC_SHEET='Journal';
let syncToken='',syncExpiry=0,syncBusy=false,syncMessage='尚未連線',syncConflict=null,gisPromise=null,syncConfig=syncReadConfig();
function syncReadConfig(){try{let x=JSON.parse(localStorage.getItem(SYNC_KEY)||'{}');return x&&typeof x==='object'?x:{}}catch{return {}}}
function syncSetConfig(x){localStorage.setItem(SYNC_KEY,JSON.stringify(x));syncConfig=x}
function syncConnected(){return !!syncToken&&Date.now()<syncExpiry}
function syncStatus(s){syncMessage=s;let e=document.querySelector('#sync-status');if(e)e.textContent=s;let h=document.querySelector('#sync-header');if(h)h.textContent=syncConnected()?(syncBusy?'同步中':/衝突|多個版本|新版本|未同步/.test(syncMessage)?'待確認':'已連線'):'未連線'}
function syncSheetId(s){return String(s||'').trim().match(/(?:\/spreadsheets\/d\/)?([A-Za-z0-9_-]{20,})(?:[/?#]|$)/)?.[1]||''}
function syncClientId(s){return /^[A-Za-z0-9_-]+\.apps\.googleusercontent\.com$/.test(s)}
function syncLoadGIS(){if(window.google?.accounts?.oauth2)return Promise.resolve();if(gisPromise)return gisPromise;gisPromise=new Promise((resolve,reject)=>{let el=document.createElement('script');el.src='https://accounts.google.com/gsi/client';el.async=true;el.onload=()=>resolve();el.onerror=()=>{gisPromise=null;el.remove();reject(Error('無法載入 Google 登入，請確認網路'))};document.head.append(el)});return gisPromise}
function syncPage(){
 show('<h2>電腦與手機同步</h2><p id="sync-status" role="status">'+esc(syncMessage)+'</p><p class="muted">只同步指定的旅遊專案與其回收區；其他專案、全域設定、匯入紀錄不會上傳。登入憑證不會儲存。</p>'+field('Google OAuth Client ID','sync-client',syncConfig.client||'','text','autocomplete="off"')+field('同步試算表 ID 或網址（首次可留空）','sync-sheet',syncConfig.sheet||'','text','autocomplete="off"')+button('儲存連線設定','syncsetup','primary')+(syncConfig.client?button('登入 Google','synclogin'):'')+(syncConnected()?'<div class="sync-actions">'+(syncConfig.sheet?button('現在同步','syncnow','primary'):button('建立私人同步試算表','syncnew','primary'))+button('中斷登入','synclogout')+'</div>':'')+(syncConfig.sheet?'<p><small>同步專案：'+esc(syncConfig.projectId||'尚未首次同步')+'<br>最後成功同步：'+esc(syncConfig.last?new Date(syncConfig.last).toLocaleString('zh-TW'):'尚無')+'</small></p><button type="button" data-action="synccopy">複製同步設定（Client ID＋試算表 ID）</button>':'')+'<p class="muted">保持 App 開啟且登入有效時，每 45 秒檢查同步。離線、自動同步衝突或授權到期時，保留本機資料；重新連線後可再同步。</p>'+button('設定方式','synchelp'));
}
function syncHelp(){show('<h2>首次設定 Google</h2><ol><li>在 Google Cloud Console 建立或選擇專案，啟用 Google Sheets API。</li><li>Google Auth Platform 設定外部測試使用者為自己。</li><li>建立「網頁應用程式」OAuth Client，授權 JavaScript 來源填入 <b>https://krokustsquare.github.io</b>（不含路徑）。</li><li>把 Client ID 貼到 App；不需要 Client Secret。</li><li>電腦先登入、建立私人試算表及同步。手機填入相同 Client ID 和試算表 ID，再登入同一 Google 帳號。</li></ol><p>權限僅限此 App 建立或獲授權的檔案。不要公開分享試算表。</p>'+link('Google Cloud Console','https://console.cloud.google.com/')+button('返回','syncopen'))}
async function syncAPI(path,method='GET',body){
 if(!syncConnected())throw Error('Google 登入已到期，請重新登入');
 const res=await fetch('https://sheets.googleapis.com/v4/spreadsheets'+path,{method,cache:'no-store',headers:{Authorization:'Bearer '+syncToken,...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})});
 if(res.status===401){syncToken='';syncExpiry=0;throw Error('Google 登入已到期，請重新登入')}
 if(!res.ok){let x;try{x=await res.json()}catch{}throw Error('Google Sheets：'+(x?.error?.message||res.status))}
 return res.json();
}
const syncRange=r=>'/'+encodeURIComponent(syncConfig.sheet)+'/values/'+encodeURIComponent(SYNC_SHEET+'!'+r);
function syncPayload(id){let p=state.projects.find(x=>x.id===id);return p?{project:clone(p),trash:clone(state.trash.filter(t=>t.project===id))}:null}
async function syncHash(payload){if(!payload)return '';let buf=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(payload)));return Array.from(new Uint8Array(buf),x=>x.toString(16).padStart(2,'0')).join('')}
async function syncEncode(payload){let bytes=new TextEncoder().encode(JSON.stringify(payload)),mode='raw';if(typeof CompressionStream!=='undefined'&&typeof DecompressionStream!=='undefined'){bytes=new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());mode='gzip'}let raw='';for(let i=0;i<bytes.length;i+=16384)raw+=String.fromCharCode(...bytes.subarray(i,i+16384));let b64=btoa(raw);if(b64.length>1800000)throw Error('此專案的同步資料超過 1.8 MB（壓縮後）；請保留本機備份並減少大型附件。');return [mode,...b64.match(/.{1,40000}/g)]}
async function syncDecode(mode,chunks){if(!['gzip','raw'].includes(mode)||!chunks.length||chunks.join('').length>1800000)throw Error('同步版本格式不符');let bytes=Uint8Array.from(atob(chunks.join('')),c=>c.charCodeAt(0));if(mode==='gzip'){if(typeof DecompressionStream==='undefined')throw Error('此瀏覽器不支援同步解壓縮，請更新系統');bytes=new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())}let p=JSON.parse(new TextDecoder().decode(bytes));validateProject(p.project);if(!Array.isArray(p.trash)||p.trash.some(t=>t.project!==p.project.id||!validId(t.id)||!Array.isArray(t.records)))throw Error('同步回收區格式錯誤');p.trash.forEach(t=>t.records.forEach(validateRecord));return p}
function syncParseJournal(values){
 if(values[0]?.[0]!=='travel-sync-v1'||!validId(values[0]?.[1]))throw Error('不是此 App 建立的同步試算表，請確認 ID');
 let id=values[0][1],rows=values.slice(1).filter(r=>r.length);if(rows.length!==values.length-1)throw Error('同步紀錄中有空列，請勿手動修改試算表');
 let map=new Map(),ancestors=new Set();rows.forEach((r,i)=>{let [rev,par,hash,time,mode]=r,parents;try{parents=JSON.parse(par)}catch{throw Error('同步版本索引不符')}if(!validId(rev)||!Array.isArray(parents)||parents.some(x=>!validId(x))||!/^([a-f0-9]{64})$/.test(hash)||!['raw','gzip'].includes(mode)||map.has(rev)||parents.some(x=>!map.has(x)))throw Error('同步版本索引不符，保留本機資料');parents.forEach(x=>ancestors.add(x));map.set(rev,{rev,parents,hash,time,mode,row:i+2})});return{id,heads:[...map.values()].filter(x=>!ancestors.has(x.rev)),map};
}
async function syncJournal(){let data=await syncAPI(syncRange('A1:E'));return syncParseJournal(data.values||[])}
async function syncRemote(log,rev){let entry=log.map.get(rev);if(!entry)throw Error('找不到同步版本');let data=await syncAPI(syncRange(entry.row+':'+entry.row));let r=data.values?.[0];if(r?.[0]!==rev)throw Error('同步版本已改變');let p=await syncDecode(r[4],r.slice(5));if(p.project.id!==log.id||await syncHash(p)!==entry.hash)throw Error('同步資料完整性檢查失敗');return p}
async function syncAppend(log,payload,parents){let hash=await syncHash(payload),encoded=await syncEncode(payload),rev=uid(),row=[rev,JSON.stringify(parents),hash,new Date().toISOString(),...encoded];await syncAPI(syncRange('A:GR')+':append?valueInputOption=RAW&insertDataOption=INSERT_ROWS','POST',{majorDimension:'ROWS',values:[row]});return{rev,hash}}
function syncRemember(id,rev,hash){syncSetConfig({...syncConfig,projectId:id,revision:rev,hash,last:new Date().toISOString()})}
async function syncApply(payload,expectedHash){if(await syncHash(syncPayload(payload.project.id))!==expectedHash)throw Error('本機剛有新修改，請再次同步');let before=clone(state),i=state.projects.findIndex(x=>x.id===payload.project.id),old=syncPayload(payload.project.id);if(i>=0)state.projects[i]=clone(payload.project);else state.projects.push(clone(payload.project));state.trash=state.trash.filter(t=>t.project!==payload.project.id).concat(clone(payload.trash));if(!state.active)state.active=payload.project.id;if(old)state.history.push({at:new Date().toISOString(),note:'同步前本機備份（可下載）',before:{...before,history:before.history.map(({before,...h})=>h)}});try{validState(state);await persist();render()}catch(e){state=before;throw e}}
async function syncNew(){
 if(syncBusy)return;if(!project())throw Error('請先建立或匯入要同步的旅遊專案');if(syncConfig.sheet)throw Error('已設定試算表，請直接同步');if(!confirm('建立私人試算表，並同步目前專案「'+project().title+'」？'))return;
 let id=project().id,created=null;syncBusy=true;syncStatus('正在建立私人試算表…');
 try{created=await syncAPI('','POST',{properties:{title:'Little Journey 私人同步'},sheets:[{properties:{title:SYNC_SHEET,gridProperties:{rowCount:100,columnCount:200}}}]});let path='/'+encodeURIComponent(created.spreadsheetId)+'/values/'+encodeURIComponent(SYNC_SHEET+'!A1:B1')+'?valueInputOption=RAW';await syncAPI(path,'PUT',{values:[['travel-sync-v1',id]]});syncSetConfig({...syncConfig,sheet:created.spreadsheetId,projectId:id,revision:'',hash:''})}
 catch(e){syncStatus('建立未完成：'+e.message+(created?.spreadsheetId?'（已建立空白試算表，尚未寫入私人資料；請在 Drive 檢查）':''));throw e}finally{syncBusy=false}
 await syncNow(true)
}
function syncConflictPage(log,localHash){syncConflict={log,localHash};show('<h2>同步需確認</h2><p>電腦與手機的版本不同。先保留兩邊的資料，選擇這次要採用的版本。</p><p class="muted">選擇雲端版本前，會保存本機備份；歷史雲端版本也會保留。</p>'+button('匯出本機完整備份','backup')+(localHash?button('採用本機版本','syncresolve:local','primary'):'')+log.heads.map(h=>card('<small>'+esc(h.time?new Date(h.time).toLocaleString('zh-TW'):'')+'</small><p>雲端版本 '+esc(h.rev.slice(0,8))+'</p>'+button('採用這個雲端版本','syncresolve:'+h.rev),'thin')).join('')+button('暫不同步','close'))}
function syncEditing(){return !!document.querySelector('#dialog')?.open||!!document.querySelector('#main form')||!!document.activeElement?.closest?.('input,textarea,select,[contenteditable],form')}
async function syncNow(manual=false){
 if(syncBusy||!syncConnected()||!syncConfig.sheet)return;if(!manual&&(!syncConfig.revision||syncEditing()))return;
 syncBusy=true;syncStatus('同步中…');try{
  await saveChain;let log=await syncJournal();if(syncConfig.projectId&&syncConfig.projectId!==log.id)throw Error('同步專案不符');let local=syncPayload(log.id),hash=await syncHash(local),head=log.heads[0],base=syncConfig.hash||'';
  if(!log.heads.length){if(!local)throw Error('試算表尚無資料，請先在原裝置同步');if(!manual)return;let e=await syncAppend(log,local,[]);syncRemember(log.id,e.rev,e.hash)}
  else if(log.heads.length>1){syncStatus('多個版本，請手動處理');if(manual)syncConflictPage(log,hash);return}
  else if(hash===head.hash){syncRemember(log.id,head.rev,head.hash)}
  else if(!local&&base){syncStatus('本機專案已移除，請手動確認');if(manual)syncConflictPage(log,hash);return}
  else if(!local||hash===base){let data=await syncRemote(log,head.rev);if(!manual&&syncEditing())return;if(await syncHash(syncPayload(log.id))!==hash)throw Error('本機剛有新修改，請再次同步');await syncApply(data,hash);syncRemember(log.id,head.rev,head.hash)}
  else if(base&&head.hash===base){let e=await syncAppend(log,local,[head.rev]);syncRemember(log.id,e.rev,e.hash)}
  else{syncStatus('版本衝突，請手動處理');if(manual)syncConflictPage(log,hash);return}
  // Recheck for races: independent writers append instead of overwriting.
  let check=await syncJournal();if(check.heads.length!==1||check.heads[0].hash!==syncConfig.hash){syncStatus('雲端有新版本，請再次同步');return}
  syncStatus('已同步 '+new Date().toLocaleTimeString('zh-TW',{hour:'2-digit',minute:'2-digit'}));if(manual&&document.querySelector('#sync-status'))syncPage();
 }catch(e){syncStatus('未同步：'+e.message);if(manual)toast(e.message)}finally{syncBusy=false;syncStatus(syncMessage)}
}
async function syncResolve(which){if(!syncConflict||syncBusy)return;syncBusy=true;try{let {log,localHash}=syncConflict,now=await syncJournal();if(now.id!==log.id||JSON.stringify(now.heads.map(h=>h.rev))!==JSON.stringify(log.heads.map(h=>h.rev)))throw Error('雲端版本剛有變動，請重新同步');if(await syncHash(syncPayload(log.id))!==localHash)throw Error('本機資料剛有變動，請重新同步');let payload=which==='local'?syncPayload(log.id):await syncRemote(log,which);if(!payload)throw Error('找不到版本');if(!confirm('確認以所選版本建立新的同步版本？'))return;let e=await syncAppend(now,payload,now.heads.map(h=>h.rev));if(which!=='local')await syncApply(payload,localHash);syncRemember(log.id,e.rev,e.hash);syncConflict=null;close();syncStatus('版本已確認，請再次同步檢查');toast('版本已確認')}catch(e){toast(e.message)}finally{syncBusy=false}}
async function syncAction(cmd,id){
 if(cmd==='syncopen')return syncPage();if(cmd==='synchelp')return syncHelp();
 if(cmd==='syncsetup'){if(syncBusy)return;let client=document.querySelector('[name="sync-client"]').value.trim(),raw=document.querySelector('[name="sync-sheet"]').value.trim(),sheet=syncSheetId(raw);if(!syncClientId(client)||raw&&!sheet)return toast('請核對 Client ID 與試算表 ID');let changed=client!==syncConfig.client||sheet!==syncConfig.sheet;if(changed&&syncConfig.sheet&&!confirm('變更連線目標？既有本機資料不會刪除。'))return;if(changed){syncToken='';syncExpiry=0}syncSetConfig(changed?{client,sheet}:{...syncConfig,client,sheet});syncStatus('設定已儲存，請登入 Google');await syncLoadGIS().catch(e=>syncStatus(e.message));return syncPage()}
 if(cmd==='synclogin'){if(syncBusy)return;if(!window.google?.accounts?.oauth2){await syncLoadGIS();toast('Google 登入已準備，請再點一次');return}let client=google.accounts.oauth2.initTokenClient({client_id:syncConfig.client,scope:SYNC_SCOPE,include_granted_scopes:false,callback:r=>{if(r.error||!r.access_token){syncStatus('登入未完成');return}syncToken=r.access_token;syncExpiry=Date.now()+Math.max(0,(Number(r.expires_in)||3600)-30)*1000;syncStatus('Google 已授權，請建立或同步');syncPage()},error_callback:()=>syncStatus('登入視窗未完成')});client.requestAccessToken({prompt:'select_account'});return}
 if(cmd==='synclogout'){if(syncBusy)return toast('請等待同步完成');syncToken='';syncExpiry=0;syncStatus('已中斷 Google 登入；本機資料保留');return syncPage()}
 if(cmd==='syncnew')return syncNew();if(cmd==='syncnow')return syncNow(true);if(cmd==='syncresolve')return syncResolve(id);
 if(cmd==='synccopy')return copy('Client ID：'+syncConfig.client+'\n試算表 ID：'+syncConfig.sheet);
}
setInterval(()=>{if(navigator.onLine&&syncConnected()&&syncConfig.sheet)syncNow(false)},45000);
window.addEventListener('online',()=>{if(syncConnected()&&syncConfig.sheet)syncNow(false)});
