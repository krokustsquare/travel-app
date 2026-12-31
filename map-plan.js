'use strict';
// Generic offline, private illustrated itinerary. All destination content comes from imported records.
const mapKinds={entry:['🚪','集合／入口','#735da6'],animal:['🐼','動物','#3b7753'],ride:['🎢','遊樂','#326e9a'],food:['🍴','美食','#b06525'],shop:['🛍️','購物','#b64d70'],tax:['🧾','退稅','#42545d']};
let mapView=null;
// Screen-space pin layout only: never alter saved coordinates, route order or completion data.
let mpObserver=null;
function mpStopLayout(){if(mpObserver){mpObserver.disconnect();mpObserver=null}}
function mpPinLayout(points,width,height,diameter){
 const margin=diameter/2+3, separation=diameter+6, min2=separation*separation, result=[];
 const clamp=(v,max)=>Math.max(Math.min(margin,max/2),Math.min(Math.max(max-margin,max/2),v));
 const fits=(x,y)=>result.every(p=>(p.x-x)**2+(p.y-y)**2>=min2-.001);
 const maxRadius=Math.hypot(width,height);
 for(const a of points){
  const ax=a.x*width/100,ay=a.y*height/100;
  let x=clamp(ax,width),y=clamp(ay,height),found=fits(x,y);
  // Search outward from the true position and choose the closest available centre.
  if(!found){
   let best=null;
   for(let radius=4;radius<=maxRadius+4&&!best;radius+=4){
    const samples=Math.max(16,Math.ceil(radius*Math.PI/3));
    for(let k=0;k<samples;k++){
     const angle=2*Math.PI*k/samples,cx=clamp(ax+radius*Math.cos(angle),width),cy=clamp(ay+radius*Math.sin(angle),height);
     if(!fits(cx,cy))continue;
     const d=(cx-ax)**2+(cy-ay)**2;
     if(!best||d<best.d)best={x:cx,y:cy,d};
    }
   }
   if(best){x=best.x;y=best.y;found=true}
  }
  result.push({id:a.id,ax,ay,x,y,crowded:!found});
 }
 return result;
}
function mpLayoutPins(stage,r){
 const width=stage.clientWidth,height=stage.clientHeight,pins=[...stage.querySelectorAll('.mp-pin')];
 if(!width||!height||!pins.length)return;
 const ids=new Set(pins.map(b=>b.dataset.action.split(':')[1])),points=r.mapPlan.points.filter(p=>ids.has(p.id));
 const diameter=pins[0].offsetWidth||23,layout=mpPinLayout(points,width,height,diameter),byId=new Map(layout.map(a=>[a.id,a]));
 for(const b of pins){const a=byId.get(b.dataset.action.split(':')[1]);if(!a)continue;b.style.left=(a.x/width*100)+'%';b.style.top=(a.y/height*100)+'%'}
 const leaders=stage.querySelector('.mp-pin-leaders');
 if(leaders){
  leaders.setAttribute('viewBox','0 0 '+width+' '+height);
  // Draw a fine connector only for visibly displaced markers, anchored at the original map coordinate.
  leaders.innerHTML=layout.filter(a=>Math.hypot(a.x-a.ax,a.y-a.ay)>4).map(a=>'<line x1="'+a.ax.toFixed(2)+'" y1="'+a.ay.toFixed(2)+'" x2="'+a.x.toFixed(2)+'" y2="'+a.y.toFixed(2)+'"/><circle cx="'+a.ax.toFixed(2)+'" cy="'+a.ay.toFixed(2)+'" r="2.2"/>').join('');
 }
 const warning=stage.closest('.mp-map-window')?.nextElementSibling;
 if(warning?.classList.contains('mp-crowding'))warning.hidden=!layout.some(p=>p.crowded);
}
function mpBindLayout(r){
 mpStopLayout();
 const stage=$('.mp-map-stage');if(!stage)return;
 const run=()=>{if(stage.isConnected)mpLayoutPins(stage,r)};
 run();
 if(typeof ResizeObserver!=='undefined'){mpObserver=new ResizeObserver(run);mpObserver.observe(stage)}
}

function mapImageOK(a){return !!a&&typeof a.data==='string'&&/^data:image\/(webp|png|jpeg|gif);base64,[A-Za-z0-9+/=]+$/.test(a.data)}
function validateMapPlan(r){
 if(r.mapTransport!==undefined){const t=r.mapTransport,valid=(s,n)=>typeof s==='string'&&s.trim()&&s.length<=n;if(!r.mapPlan||!t||!Array.isArray(t.routes)||t.routes.length>20||t.routes.some(a=>!a||!valid(a.title,100)||!valid(a.route,200)||!valid(a.note,500))||!Array.isArray(t.legs)||t.legs.length>60||t.legs.some(a=>!a||!validId(a.pointId)||!valid(a.text,500))||new Set(t.legs.map(a=>a.pointId)).size!==t.legs.length)throw Error('園區交通格式錯誤')}
 if(r.mapPlan===undefined)return;
 const p=r.mapPlan,isText=t=>typeof t==='string',pct=n=>typeof n==='number'&&Number.isFinite(n)&&n>=0&&n<=100;
 if(!p||!validId(p.dayId)||!isText(p.stopTitle)||!p.stopTitle.trim()||!Number.isFinite(p.width)||!Number.isFinite(p.height)||p.width<=0||p.height<=0||!Number.isInteger(p.image)||!mapImageOK(r.attachments?.[p.image])||!Array.isArray(p.points)||!p.points.length||p.points.length>60)throw Error('園區地圖格式錯誤');
 const ids=new Set();
 for(const a of p.points){
  if(!a||!validId(a.id)||ids.has(a.id)||!isText(a.title)||!a.title.trim()||!Object.hasOwn(mapKinds,a.kind)||!pct(a.x)||!pct(a.y)||!Array.isArray(a.photos||[])||(a.photos||[]).some(k=>!k||!Number.isInteger(k.index)||!mapImageOK(r.attachments?.[k.index])||(k.crop!==undefined&&(!Array.isArray(k.crop)||k.crop.length!==4||!k.crop.every(pct)||k.crop[2]<=0||k.crop[3]<=0||k.crop[0]+k.crop[2]>100||k.crop[1]+k.crop[3]>100))))throw Error('地圖站點／照片格式錯誤');
  ids.add(a.id);
 }
 if(r.mapProgress!==undefined&&(!r.mapProgress||typeof r.mapProgress!=='object'||Array.isArray(r.mapProgress)||Object.entries(r.mapProgress).some(([k,v])=>!ids.has(k)||typeof v!=='boolean')))throw Error('地圖完成狀態格式錯誤');
}
// Validate all point edits together before applying. Preserve existing attachments and completion states.
function prepareMapSplit(record,op){
 if(op.additionalEdits!==undefined&&(!Array.isArray(op.additionalEdits)||op.additionalEdits.length>9))throw Error('附加地圖更新格式錯誤');
 let changes=prepareMapSplitOne(record,op),ids=new Set([op.expectedPoint.id]);
 for(const edit of op.additionalEdits||[]){
  if(!edit?.expectedPoint||ids.has(edit.expectedPoint.id))throw Error('地圖站點重複更新');
  ids.add(edit.expectedPoint.id);changes=prepareMapSplitOne({...record,...changes},edit);
 }
 return changes;
}
function prepareMapSplitOne(record,op){
 if(!record?.mapPlan||!op.expectedPoint||!validId(op.expectedPoint.id)||!Array.isArray(op.points)||op.points.length<1||op.points.length>20||!Array.isArray(op.attachments)||op.attachments.length>30||op.attachments.some(a=>!a||typeof a.name!=='string'||!mapImageOK(a)))throw Error('地圖拆分格式錯誤');
 const p=record.mapPlan,at=p.points.findIndex(a=>a.id===op.expectedPoint.id),point=p.points[at];
 const canonical=x=>Array.isArray(x)?x.map(canonical):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
 if(at<0||JSON.stringify(canonical(point))!==JSON.stringify(canonical(op.expectedPoint)))throw Error('原地圖站點不存在或已修改，請確認版本後再匯入，未變更任何資料。');
 if(op.points.length>1&&record.mapProgress?.[point.id]===true)throw Error('原合併站點已標記完成，請先取消該站完成狀態，再拆分為獨立設施，避免誤標。');
 if(op.points[0]?.id!==point.id)throw Error('地圖拆分必須保留原站點 ID');
 const base=record.attachments?.length||0;
 const newPoints=op.points.map(a=>{
  if(!a||!Array.isArray(a.photos)||a.photos.some(photo=>!photo||!Number.isInteger(photo.index)||photo.index<0||photo.index>=op.attachments.length))throw Error('新增站點照片索引錯誤');
  return {...a,photos:a.photos.map(photo=>({...photo,index:photo.index+base}))};
 });
 const append=(current,extra)=>typeof extra==='string'&&extra.trim()?[current,extra.trim()].filter(Boolean).join('\n'):current;
 const changes={attachments:[...(record.attachments||[]),...clone(op.attachments)],mapPlan:{...p,points:[...p.points.slice(0,at),...newPoints,...p.points.slice(at+1)],note:append(p.note,op.noteAppend),alert:append(p.alert,op.alertAppend)}};
 validateRecord({...record,...changes});
 return changes;
}
function plansForStop(dayId,x){return (project()?.records||[]).filter(r=>r.mapPlan?.dayId===dayId&&r.mapPlan.stopTitle===x.title)}
function mapLauncher(r){return '<button type="button" class="map-launch" data-action="mapplanopen:'+esc(r.id)+'">'+uiIcon('map')+'<span>開啟園區地圖<small> '+r.mapPlan.points.length+' 個站點 · '+r.mapPlan.points.filter(a=>r.mapProgress?.[a.id]).length+' 已完成</small></span>'+uiIcon('right')+'</button>'}
function thumbContent(a,crop,alt){
 if(!mapImageOK(a))return '';
 if(!crop)return '<img src="'+esc(a.data)+'" alt="'+esc(alt||a.name)+'" loading="lazy">';
 const [x,y,w,h]=crop;
 return '<span class="mp-crop" style="--cx:'+(-x/w*100)+'%;--cy:'+(-y/h*100)+'%;--cw:'+(100/w*100)+'%;--ch:'+(100/h*100)+'%"><img src="'+esc(a.data)+'" alt="'+esc(alt||a.name)+'" loading="lazy"></span>';
}
function guideThumbnail(r){
 const i=(r.attachments||[]).findIndex(mapImageOK);
 if(i>=0)return '<button class="guide-thumb" data-action="showatt:'+esc(r.id)+':'+i+'">'+thumbContent(r.attachments[i],null,r.title)+'<span>查看預覽圖</span>'+uiIcon('expand')+'</button>';
 for(const plan of project()?.records||[]){if(!plan.mapPlan)continue;const point=plan.mapPlan.points.find(a=>a.recordId===r.id),photo=point?.photos?.[0];if(photo)return '<button class="guide-thumb" data-action="mapplanopen:'+esc(plan.id)+':'+esc(point.id)+'">'+thumbContent(plan.attachments[photo.index],photo.crop,photo.label)+'<span>查看預覽圖及園區位置</span>'+uiIcon('map')+'</button>'}
 return '';
}
function mpRecord(){return mapView&&get(mapView.id)}
function mpPoint(r){return r.mapPlan.points.find(a=>a.id===mapView.selected)||r.mapPlan.points[0]}
function mpKind(a){return mapKinds[a.kind]}
function mpIndex(r,a){return r.mapPlan.points.indexOf(a)+1}
function mpThumb(r,a,i){const item=a.photos?.[i];return item?'<button class="mp-thumb" data-action="mapplanphoto:'+esc(a.id)+':'+i+'" aria-label="放大 '+esc(item.label||r.attachments[item.index].name)+'">'+thumbContent(r.attachments[item.index],item.crop,item.label)+'<span>'+esc(item.label||r.attachments[item.index].name)+'</span></button>':''}
function mpTransportText(r,a){return r.mapTransport?.legs.find(x=>x.pointId===a.id)?.text||''}
function mpSharedPhoto(a){let item=a.recordId&&get(a.recordId);return validNearbyPhoto(item?.productPhoto)?item:null}
function mpSharedThumb(a){let item=mpSharedPhoto(a);return item?'<button type="button" class="mp-thumb" data-action="mapplansharedphoto:'+esc(item.id)+'"><img src="'+esc(item.productPhoto)+'" alt="'+esc(item.title)+'"><span>餐點參考照片</span></button>':''}
function mpDetails(r,a){
 const n=mpIndex(r,a),[icon,kind,color]=mpKind(a),done=!!r.mapProgress?.[a.id],photos=a.photos||[];
 return '<div class="mp-detail-head"><span class="mp-number" style="--pin:'+color+'">'+n+'</span><div><small>'+esc(a.area||kind)+(a.mapNo?' · 地圖 '+esc(a.mapNo)+' 號':'')+'</small><h3>'+esc(a.title)+'</h3></div>'+button(done?'✓ 已完成':'標記完成','mapplandone:'+a.id,done?'active':'')+'</div>'+
  '<div class="mp-tags">'+tag(icon+' '+kind,'gray')+(a.priority?tag(a.priority,a.priority==='指定必做'?'green':'gray'):'')+(a.time?tag('⏰ '+a.time,'yellow'):'')+'</div>'+
  (a.warning?'<div class="mp-alert">'+esc(a.warning)+'</div>':'')+(a.ko?'<p class="mp-ko">'+esc(a.ko)+'</p>':'')+(a.price?'<strong class="mp-price">'+esc(a.price)+'</strong>':'')+
  (photos.length||mpSharedPhoto(a)?'<div class="mp-thumbs">'+mpSharedThumb(a)+photos.map((_,i)=>mpThumb(r,a,i)).join('')+'</div>':'')+
  (a.note?txt(a.note):'')+((mpTransportText(r,a)||a.transfer)?'<div class="mp-transfer">'+uiIcon(mpTransportText(r,a)?'map':'walk')+' '+esc(mpTransportText(r,a)||a.transfer)+'</div>':'')+
  (a.url?link('當日營運資訊',a.url):'')+
  '<div class="mp-next">'+(n>1?button('← 上一站','mapplanselect:'+r.mapPlan.points[n-2].id):'<span></span>')+(n<r.mapPlan.points.length?button('下一站 →','mapplanselect:'+r.mapPlan.points[n].id,'primary'):'')+'</div>';
}
function mpMapBody(r){
 const p=r.mapPlan,points=p.points,selected=mpPoint(r).id,shown=a=>mapView.filter==='all'||mapView.filter===a.kind||a.id===selected;
 return '<div class="mp-toolbar">'+button('−','mapplanzoom:out')+'<span>'+Math.round(mapView.zoom*100)+'%</span>'+button('＋','mapplanzoom:in')+button('全圖','mapplanzoom:reset')+'</div>'+
 '<div class="mp-map-window '+(mapView.zoom===1?'mp-overview':'')+'" tabindex="0" aria-label="園區地圖，可放大捲動"><div class="mp-map-stage" style="width:'+mapView.zoom*100+'%;aspect-ratio:'+p.width+'/'+p.height+';--mp-ratio:'+(p.width/p.height)+'"><img class="mp-map-image" src="'+esc(r.attachments[p.image].data)+'" alt="園區原始地圖"><svg aria-hidden="true" class="mp-route" viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="'+points.map(a=>a.x+','+a.y).join(' ')+'" fill="none" stroke="#293d49" stroke-dasharray="1.2 1.1" stroke-width=".5" vector-effect="non-scaling-stroke"/></svg><svg aria-hidden="true" class="mp-pin-leaders"></svg>'+
 points.filter(shown).map(a=>{const [,,color]=mpKind(a);return '<button class="mp-pin '+(selected===a.id?'selected ':'')+(r.mapProgress?.[a.id]?'complete':'')+'" style="left:'+a.x+'%;top:'+a.y+'%;--pin:'+color+'" data-action="mapplanselect:'+esc(a.id)+'" aria-label="第 '+mpIndex(r,a)+' 站 '+esc(a.title)+'" aria-pressed="'+(selected===a.id)+'"><b>'+mpIndex(r,a)+'</b></button>'}).join('')+
 '</div></div><small class="mp-crowding" hidden>站點過於密集，可放大地圖或依分類篩選。</small><small class="mp-map-disclaimer">編號為建議順序；短線連到原標記位置，虛線為站點串接，並非實際步道路徑。</small>'+
 '<div class="mp-legend">'+[['all','全部',null],...Object.entries(mapKinds).filter(([k])=>points.some(a=>a.kind===k)).map(([k,[,n,color]])=>[k,n,color])].map(([k,label,color])=>'<button type="button" class="'+(mapView.filter===k?'active':'')+'" data-action="mapplanfilter:'+esc(k)+'" aria-pressed="'+(mapView.filter===k)+'">'+(color?'<span class="mp-legend-dot" style="--pin:'+color+'" aria-hidden="true"></span>':'')+esc(label)+'</button>').join('')+'</div>';
}
function mpDetailSection(r,a){return '<section class="mp-detail" id="mp-detail" aria-live="polite">'+mpDetails(r,a)+'</section>'}
function mpSequence(r){return '<div class="mp-sequence">'+r.mapPlan.points.map((a,i)=>{
 const [icon,,color]=mpKind(a),photo=a.photos?.[0],shared=mpSharedPhoto(a),selected=a.id===mapView.selected,expanded=selected&&mapView.sequenceExpanded;
 return '<div class="mp-seq-item">'+(mpTransportText(r,a)?'<div class="mp-leg">'+uiIcon('map')+'<span>'+esc(mpTransportText(r,a))+'</span></div>':'')+'<button class="mp-seq-row '+(selected?'selected':'')+'" data-action="mapplanseqselect:'+esc(a.id)+'" aria-expanded="'+!!expanded+'"><span class="mp-number" style="--pin:'+color+'">'+(r.mapProgress?.[a.id]?'✓':i+1)+'</span>'+(shared?'<span class="mp-seq-image"><img src="'+esc(shared.productPhoto)+'" alt="'+esc(shared.title)+'"></span>':photo?'<span class="mp-seq-image">'+thumbContent(r.attachments[photo.index],photo.crop,photo.label)+'</span>':'<span class="mp-seq-icon">'+icon+'</span>')+'<span class="mp-seq-copy"><strong>'+esc(a.title)+'</strong><small>'+esc(a.area||'')+(a.time?' · '+esc(a.time):'')+'</small></span>'+uiIcon(expanded?'up':'down')+'</button>'+(expanded?mpDetailSection(r,a):'')+'</div>';
 }).join('')+'</div>'}
function mpShell(r){
 const p=r.mapPlan, mapMode=mapView.mode==='map';
 show('<section class="mp-shell"><div class="mp-heading"><div><small>'+esc(p.date||'')+'</small><h2>'+esc(r.title)+'</h2></div><span class="mp-progress">'+p.points.filter(a=>r.mapProgress?.[a.id]).length+'/'+p.points.length+'</span></div>'+
 (p.alert?'<div class="mp-alert">'+esc(p.alert)+'</div>':'')+(r.mapTransport?.routes.length?detail('園區交通｜免費索道車／纜車',r.mapTransport.routes.map(a=>'<div class="mp-transport-route"><strong>'+esc(a.title)+'</strong><small>'+esc(a.route)+'</small><p>'+esc(a.note)+'</p></div>').join('')+'<small>依當日營運、排隊及集合時間調整，不必為搭乘而繞路。</small>'):'')+
 '<div class="mp-tabs">'+button('🗺 地圖','mapplanmode:map',mapMode?'active':'')+button('☷ 順序','mapplanmode:sequence',!mapMode?'active':'')+'</div><div id="mp-body">'+(mapMode?mpMapBody(r):mpSequence(r))+'</div>'+(mapMode?mpDetailSection(r,mpPoint(r)):'')+
 (p.note?detail('行程與時間配置',txt(p.note)):'')+'</section>',button(mapMode?'返回地圖':'返回順序','mapplanbody'));
 modal.classList.add('map-plan-modal');
 if(mapMode)mpBindLayout(r);
}
function mpUpdate(r,{body=false,detail=true,zoom=false}={}){
 if(mapView.mode==='sequence'){
  if(body||detail)$('#mp-body').innerHTML=mpSequence(r);
 }else{
  if(body){
   let vp=$('.mp-map-window'),oldStage=$('.mp-map-stage'),l=vp?.scrollLeft||0,t=vp?.scrollTop||0;
   const cx=oldStage?.clientWidth?Math.max(0,Math.min(1,(l+vp.clientWidth/2)/oldStage.clientWidth)):.5,cy=oldStage?.clientHeight?Math.max(0,Math.min(1,(t+vp.clientHeight/2)/oldStage.clientHeight)):.5;
   $('#mp-body').innerHTML=mpMapBody(r);mpBindLayout(r);vp=$('.mp-map-window');
   const stage=$('.mp-map-stage');
   if(mapView.zoom===1){vp.scrollLeft=0;vp.scrollTop=0}
   else if(zoom){vp.scrollLeft=cx*stage.clientWidth-vp.clientWidth/2;vp.scrollTop=cy*stage.clientHeight-vp.clientHeight/2}
   else{vp.scrollLeft=l;vp.scrollTop=t}
  }else modal.querySelectorAll('.mp-pin').forEach(b=>{const id=b.dataset.action.split(':')[1],selected=id===mapView.selected;b.classList.toggle('selected',selected);b.setAttribute('aria-pressed',String(selected));b.classList.toggle('complete',!!r.mapProgress?.[id])});
  if(detail)$('#mp-detail').innerHTML=mpDetails(r,mpPoint(r));
 }
 $('.mp-progress').textContent=r.mapPlan.points.filter(a=>r.mapProgress?.[a.id]).length+'/'+r.mapPlan.points.length;
}
function mpScrollDetail(){const h=$('#mp-detail .mp-detail-head');if(h)h.scrollIntoView({block:'start',behavior:'auto'})}
async function mapPlanAction(cmd,id,v){
 if(cmd==='mapplanopen'){let r=get(id);if(!r?.mapPlan)return toast('找不到園區地圖');mapView={id,mode:'map',selected:r.mapPlan.points.some(a=>a.id===v)?v:r.mapPlan.points[0].id,zoom:1,filter:'all',sequenceExpanded:false};mpShell(r);return}
 const r=mpRecord();if(!r?.mapPlan)return toast('找不到園區地圖');
 if(cmd==='mapplanmode'){mapView.mode=id==='sequence'?'sequence':'map';mapView.sequenceExpanded=false;mpShell(r);return}
 if(cmd==='mapplanbody'){
  if(mapView.mode==='sequence'){mapView.sequenceExpanded=false;mpUpdate(r,{body:true});const row=modal.querySelector('.mp-seq-row.selected');(row||$('#mp-body')).scrollIntoView({block:'nearest',behavior:'auto'})}
  else $('.mp-tabs').scrollIntoView({block:'start',behavior:'auto'});
  return;
 }
 if(cmd==='mapplanselect'||cmd==='mapplanseqselect'){
  if(!r.mapPlan.points.some(a=>a.id===id))return;
  if(mapView.mode==='sequence'){
   const collapse=cmd==='mapplanseqselect'&&mapView.selected===id&&mapView.sequenceExpanded;
   mapView.selected=id;mapView.sequenceExpanded=!collapse;mpUpdate(r,{body:true});
   if(collapse)modal.querySelector('.mp-seq-row.selected')?.scrollIntoView({block:'nearest',behavior:'auto'});
   else mpScrollDetail();
  }else{mapView.selected=id;mpUpdate(r,{body:mapView.filter!=='all'});mpScrollDetail()}
  return;
 }
 if(cmd==='mapplanzoom'){mapView.zoom=id==='reset'?1:Math.min(3,Math.max(1,mapView.zoom+(id==='in'?.5:-.5)));mpUpdate(r,{body:true,detail:false,zoom:true});return}
 if(cmd==='mapplanfilter'){mapView.filter=id==='all'||Object.hasOwn(mapKinds,id)?id:'all';mpUpdate(r,{body:true,detail:false});return}
 if(cmd==='mapplandone'){if(!r.mapPlan.points.some(a=>a.id===id))return;r.mapProgress??={};r.mapProgress[id]=!r.mapProgress[id];await persist();mpUpdate(r,{body:true});render();return}
 if(cmd==='mapplansharedphoto'){const item=get(id);if(!validNearbyPhoto(item?.productPhoto))return;const vp=$('.mp-map-window');mapView.photoReturn={scroll:modal.scrollTop,left:vp?.scrollLeft||0,top:vp?.scrollTop||0};show('<div class="mp-photo"><h2>'+esc(item.title)+'</h2><div class="mp-photo-image"><img src="'+esc(item.productPhoto)+'" alt="'+esc(item.title)+'"></div></div>',button('返回'+(mapView.mode==='map'?'地圖':'順序'),'mapplanback','primary'));modal.classList.add('map-plan-modal');return}
 if(cmd==='mapplanphoto'){
  const a=r.mapPlan.points.find(p=>p.id===id),photo=a?.photos?.[Number(v)];if(!photo)return;
  const vp=$('.mp-map-window');mapView.photoReturn={scroll:modal.scrollTop,left:vp?.scrollLeft||0,top:vp?.scrollTop||0};
  show('<div class="mp-photo"><h2>'+esc(photo.label||a.title)+'</h2><div class="mp-photo-image">'+thumbContent(r.attachments[photo.index],photo.crop,photo.label)+'</div></div>',button('返回'+(mapView.mode==='map'?'地圖':'順序'),'mapplanback','primary'));
  modal.classList.add('map-plan-modal');return
 }
 if(cmd==='mapplanback'){
  const saved=mapView.photoReturn;mpShell(r);if(saved){const vp=$('.mp-map-window');if(vp){vp.scrollLeft=saved.left;vp.scrollTop=saved.top}modal.scrollTop=saved.scroll;delete mapView.photoReturn}return;
 }
}
