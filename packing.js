'use strict';
// Generic, project-local packing records. Private container shapes and item labels arrive through JSON.
let packMode='items',packCategory='',packQuery='',packBag='',packZone='';
const packingTasks=p=>p.records.filter(r=>r.type==='task'&&p.records.some(c=>c.id===r.category&&c.type==='category'&&c.kind==='bag'));
const packingContainers=p=>p.records.filter(r=>r.type==='container');
const packParts=r=>r.packParts?.length?r.packParts:[{id:'one',title:r.title}];
function packUnits(p){return packingTasks(p).flatMap(r=>packParts(r).map(part=>({r,part,category:part.category||p.records.find(c=>c.id===r.category)?.title||'未分類'})))}
function packContainer(p,id){return packingContainers(p).find(c=>c.id===id)}
function packPath(p,loc,seen=new Set()){
 if(loc==='worn')return '出發當天穿著／隨身';
 if(!loc||typeof loc!=='string')return '';
 const [id,z]=loc.split('/'),c=packContainer(p,id),zone=c?.zones.find(x=>x.id===z);
 if(!zone||seen.has(id))return '';
 seen.add(id);const parent=c.parent?packPath(p,c.parent,seen):'';
 return (parent?parent+' › ':'')+c.title+' › '+zone.title;
}
function packEntry(p,r,part){
 let e=r.packState?.[part.id];if(e&&(!e.location||packPath(p,e.location)))return e;
 let plan=part.plan&&packPath(p,part.plan);return {location:plan?part.plan:'',packed:false};
}
function packStatus(p,r,part){let e=packEntry(p,r,part);return e.packed?'已收納':e.location?'已分配':r.done?'已勾選・未定位':'未分配'}
function validatePackingRecord(r){
 if(r.type==='container'){
  if(!Array.isArray(r.zones)||!r.zones.length||r.zones.length>40||!/^#[0-9a-f]{6}$/i.test(r.color)||!['case','backpack','pouch','hanger'].includes(r.shape))throw Error('收納容器格式錯誤');
  let ids=new Set();for(let z of r.zones){if(!z||!validId(z.id)||ids.has(z.id)||typeof z.title!=='string'||!Array.isArray(z.rect)||z.rect.length!==4||z.rect.some(n=>!Number.isFinite(n)||n<0)||z.rect[2]<=0||z.rect[3]<=0||z.rect[0]+z.rect[2]>100||z.rect[1]+z.rect[3]>100)throw Error('隔層格式錯誤');ids.add(z.id)}
  if(r.parent!==undefined&&typeof r.parent!=='string')throw Error('收納父容器格式錯誤');
 }
 if(r.packParts!==undefined){if(!Array.isArray(r.packParts)||!r.packParts.length||r.packParts.length>100||new Set(r.packParts.map(x=>x?.id)).size!==r.packParts.length||r.packParts.some(x=>!x||!validId(x.id)||typeof x.title!=='string'||!x.title.trim()||(x.category!==undefined&&typeof x.category!=='string')||(x.plan!==undefined&&typeof x.plan!=='string')))throw Error('收納品項格式錯誤')}
 if(r.packState!==undefined){if(!r.packState||typeof r.packState!=='object'||Array.isArray(r.packState)||Object.entries(r.packState).some(([k,v])=>!validId(k)||!v||typeof v.location!=='string'||typeof v.packed!=='boolean'))throw Error('收納狀態格式錯誤')}
}
function validatePackingProject(p){for(let c of packingContainers(p)){if(c.parent){let [id,z]=c.parent.split('/');if(id===c.id||!packContainer(p,id)?.zones.some(x=>x.id===z))throw Error('收納父容器不存在');let seen=new Set([c.id]),next=packContainer(p,id);while(next){if(seen.has(next.id))throw Error('收納容器循環');seen.add(next.id);next=next.parent?packContainer(p,next.parent.split('/')[0]):null}}}}
function packDiagram(c,selected,actionName='packzone'){
 const shape=c.shape,base=shape==='case'?'<rect x="3" y="3" width="94" height="94" rx="7" fill="none" stroke="#ffffff80" stroke-width="1.3"/><path d="M4 44H96" stroke="#ffffff60" stroke-width="1.5"/>':shape==='hanger'?'<path d="M40 7V2H60V7" fill="none" stroke="#fff" stroke-width="2"/>':'<path d="M39 9V5Q50 -3 61 5V9" fill="none" stroke="#ffffffb0" stroke-width="2"/>';
 return '<div class="pack-diagram pack-'+shape+'" style="--bag-color:'+esc(c.color)+'"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+base+'</svg>'+c.zones.map(z=>{let [x,y,w,h]=z.rect;return '<button type="button" class="pack-zone '+(z.id===selected?'active':'')+'" style="left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%" data-action="'+actionName+':'+esc(c.id)+':'+esc(z.id)+'" aria-pressed="'+(z.id===selected)+'"><b>'+esc(z.id)+'</b><span>'+esc(z.title)+'</span></button>'}).join('')+'</div>';
}
function packItemRow(p,u){let {r,part}=u,e=packEntry(p,r,part);return '<div class="pack-item"><div><strong>'+esc(part.title)+'</strong><small>'+esc(packPath(p,e.location)||'尚未指定位置')+'</small></div><button type="button" class="pack-status '+(e.packed?'packed':'')+'" data-action="packedit:'+esc(r.id)+':'+esc(part.id)+'">'+esc(packStatus(p,r,part))+' '+uiIcon('map')+'</button></div>'}
function packingPage(){
 let p=project(),units=packUnits(p),bags=packingContainers(p),cats=[...new Set(units.map(u=>u.category))],assigned=units.filter(u=>packEntry(p,u.r,u.part).location).length,packed=units.filter(u=>packEntry(p,u.r,u.part).packed).length;
 if(!bags.length)return card('<h3>收納定位</h3><p>請從設定匯入包含收納容器的私人增量更新檔。原本的行李清單會保留。</p>'+button('匯入私人資料','import'));
 let out=card('<div class="row"><h3>收納進度</h3><small>已定位 '+assigned+' / '+units.length+'</small></div><progress value="'+packed+'" max="'+(units.length||1)+'"></progress><small>實際已收納 '+packed+' / '+units.length+'</small><div class="tabs">'+button('物品分類','packmode:items',packMode==='items'?'active':'')+button('包包位置圖','packmode:bags',packMode==='bags'?'active':'')+'</div>');
 if(packMode==='items'){
  if(!cats.includes(packCategory))packCategory='';
  return out+card('<label>搜尋行李<input id="pack-search" placeholder="輸入物品或位置" value="'+esc(packQuery)+'"></label><div class="pack-cats">'+['全部',...cats].map((c,i)=>button(c,'packcat:'+i,(i===0?!packCategory:packCategory===c)?'active':'')).join('')+'</div><div id="pack-results">'+packResults(p)+'</div>');
 }
 let c=packContainer(p,packBag)||bags.find(x=>!x.parent)||bags[0];packBag=c.id;if(!c.zones.some(z=>z.id===packZone))packZone=c.zones[0].id;
 let loc=c.id+'/'+packZone,children=bags.filter(b=>b.parent===loc),matches=units.filter(u=>packEntry(p,u.r,u.part).location===loc);
 return out+card('<div class="pack-cats">'+bags.filter(b=>!b.parent).map(b=>button(b.title,'packbag:'+b.id,b.id===c.id?'active':'')).join('')+'</div>'+(c.parent?'<small>'+esc(packPath(p,c.parent))+'</small>'+button('返回上層','packbag:'+c.parent.split('/')[0]):'')+'<div class="row"><h3>'+esc(c.title)+'</h3>'+(['pouch','hanger'].includes(c.shape)?button('移動收納袋','packparent:'+c.id):'')+'</div>'+packDiagram(c,packZone)+'<small>隔層定位示意，非精確比例；內側及背面以對應區塊標示。</small><h3>'+esc(c.zones.find(z=>z.id===packZone).title)+'</h3>'+children.map(b=>button('開啟 '+b.title,'packbag:'+b.id,'primary')).join('')+(matches.length?matches.map(u=>packItemRow(p,u)).join(''):'<p class="muted">這個位置尚無物品。</p>')+button('＋ 從物品清單分配','packmode:items'));
}
function packResults(p){let q=packQuery.trim().toLowerCase(),units=packUnits(p).filter(u=>(!packCategory||u.category===packCategory)&&(!q||[u.part.title,u.category,packPath(p,packEntry(p,u.r,u.part).location)].some(v=>v.toLowerCase().includes(q))));return units.map(u=>packItemRow(p,u)).join('')||'<p class="muted">沒有符合的品項。</p>'}
let packEditing=null;
function packEditor(id,partId,bagId,zoneId){
 let p=project(),r=get(id),part=r&&packParts(r).find(x=>x.id===partId);if(!part)return;
 let old=packEntry(p,r,part),bags=packingContainers(p),current=bagId??(old.location==='worn'?'worn':old.location.split('/')[0]||''),c=packContainer(p,current),z=zoneId??old.location.split('/')[1];
 if(c&&!c.zones.some(v=>v.id===z))z=c.zones[0].id;
 let loc=c?c.id+'/'+z:current==='worn'?'worn':'',same=loc===old.location;
 packEditing={project:p.id,id,partId,loc};
 show('<h2>'+esc(part.title)+'</h2><p class="muted">'+esc(packPath(p,old.location)||'尚未分配')+'</p><div class="pack-cats">'+button('未分配','packpick:none',!current?'active':'')+button('穿著／隨身','packpick:worn',current==='worn'?'active':'')+bags.filter(b=>!b.parent).map(b=>button(b.title,'packpick:'+b.id,b.id===current?'active':'')).join('')+'</div>'+(c?'<small>'+esc(c.parent?packPath(p,c.parent):'')+'</small>'+(c.parent?button('返回上層','packpick:'+c.parent.split('/')[0]):'')+packDiagram(c,z,'packchoose')+bags.filter(b=>b.parent===loc).map(b=>button('開啟 '+b.title,'packpick:'+b.id,'primary')).join(''):'')+'<p>'+esc(packPath(p,loc)||'未指定位置')+'</p><label class="check"><input type="checkbox" id="pack-packed" '+(same&&old.packed?'checked':'')+(!loc?' disabled':'')+'> 確認實際已收納／穿著</label>'+button('儲存位置','packsave','primary')+(old.location&&old.location!=='worn'?button('查看原位置圖','packlocate'):''));
}
async function packingAction(cmd,id,v){
 let p=project();if(!p)return;
 if(cmd==='packmode'){packMode=id;packQuery='';packCategory='';render();return}
 if(cmd==='packcat'){packCategory=['',...new Set(packUnits(p).map(u=>u.category))][+id]||'';render();return}
 if(cmd==='packbag'){packBag=id;packZone='';render();return}
 if(cmd==='packzone'){packBag=id;packZone=v;render();return}
 if(cmd==='packedit')return packEditor(id,v);
 if(cmd==='packparent'){let c=packContainer(p,id);if(!c||!['pouch','hanger'].includes(c.shape))return;let opts=[['','獨立／位置未指定']];for(let b of packingContainers(p)){if(b.id===id)continue;let ancestor=b,blocked=false;while(ancestor){if(ancestor.id===id){blocked=true;break}ancestor=ancestor.parent?packContainer(p,ancestor.parent.split('/')[0]):null}if(!blocked)for(let z of b.zones)opts.push([b.id+'/'+z.id,b.title+' › '+z.title])}show('<h2>調整收納袋位置</h2>'+select('上層位置','pack-parent',opts,c.parent||'')+button('儲存','packparentsave:'+id,'primary'));return}
 if(cmd==='packparentsave'){let c=packContainer(p,id),loc=document.querySelector('[name="pack-parent"]')?.value;if(!c||loc===undefined)return;let old=c.parent;try{if(loc)c.parent=loc;else delete c.parent;validatePackingProject(p);await persist();close();render();toast('收納袋位置已儲存')}catch(err){if(old)c.parent=old;else delete c.parent;toast(err.message)}return}
 if(!packEditing||packEditing.project!==p.id)return;
 let e=packEditing,r=get(e.id),part=r&&packParts(r).find(x=>x.id===e.partId);if(!part)return;
 if(cmd==='packpick')return packEditor(e.id,e.partId,id==='none'?'':id,'');
 if(cmd==='packchoose')return packEditor(e.id,e.partId,id,v);
 if(cmd==='packlocate'){let loc=packEntry(p,r,part).location;[packBag,packZone]=loc.split('/');packMode='bags';close();render();return}
 if(cmd==='packsave'){let old=clone(r),loc=e.loc;if(loc&&!packPath(p,loc))return toast('位置已不存在');r.packState={...r.packState,[part.id]:{location:loc,packed:!!loc&&$('#pack-packed').checked}};r.done=packParts(r).every(x=>packEntry(p,r,x).packed);try{await persist();close();render();toast('收納位置已儲存')}catch(err){Object.assign(r,old);if(!old.packState)delete r.packState;toast('儲存失敗，請再試一次')}}
}
document.addEventListener('input',e=>{if(e.target.id==='pack-search'){packQuery=e.target.value;$('#pack-results').innerHTML=packResults(project())}});
