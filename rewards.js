'use strict';
// Public 2027 Korea reward rules; all usage, settings and trip data remain project-local.
const krGsBuckets=[
 {key:'gs-lp',p:10,cap:100,label:'LINE Pay 共用加碼',total:'每月90萬點'},
 {key:'gs-visa',p:10,cap:100,label:'VISA 共用加碼',total:'每月60萬點'},
 {key:'gs-lai',p:7,cap:70,label:'聯邦賴點專屬加碼',total:'每月4萬點'},
 {key:'gs-ctbc',p:7.2,cap:72,label:'中信 LINE Pay VISA 專屬（不適用 JCB）',total:'每月24萬點'},
 {key:'gs-daway',p:7.5,cap:75,label:'永豐 DAWAY 專屬加碼',total:'每月7萬點'},
 {key:'gs-taishin',p:8,cap:100,label:'台新專屬加碼',total:'1月4萬點／2月6萬點'}
];
const gsBonus=(...keys)=>keys.map(key=>krGsBuckets.find(b=>b.key===key));
const gsNote='韓國 GS25 現場 LINE Pay 條碼；同意行銷資訊政策；各活動總量送完為止。';
const krOtherBuckets=[
 {key:'food-lp',p:5,cap:100,label:'吃喝｜LINE Pay 共用'},
 {key:'food-visa',p:10,cap:200,label:'吃喝｜VISA 共用'},
 {key:'food-lai',p:7,cap:140,label:'吃喝｜聯邦賴點'},
 {key:'food-ctbc',p:7.2,cap:144,label:'吃喝｜中信 JCB'},
 {key:'food-daway',p:7.5,cap:150,label:'吃喝｜永豐 DAWAY'},
 {key:'shop-visa',p:3,cap:150,label:'購物｜VISA 共用'},
 {key:'shop-lai',p:2,cap:100,label:'購物｜聯邦賴點'},
 {key:'shop-ctbc',p:2.2,cap:110,label:'購物｜中信 JCB'},
 {key:'shop-daway',p:2.5,cap:125,label:'購物｜永豐 DAWAY'}
];
const otherBonus=(...keys)=>keys.map(key=>krOtherBuckets.find(b=>b.key===key));
const krRules=[
 {id:'gs-lai-card',card:'聯邦賴點',pay:'LINE Pay',group:'gs25',base:3,bonus:gsBonus('gs-lp','gs-visa','gs-lai'),end:'2027-02-28',note:gsNote+' 電子帳單及綁定賴點卡。'},
 {id:'gs-ctbc-card',card:'中信 LINE Pay JCB',pay:'LINE Pay',group:'gs25',base:2.8,bonus:gsBonus('gs-lp'),end:'2027-02-28',note:gsNote+' 原卡韓國指定店家2.8%；JCB 專屬 GS25 上限尚未核實，暫不計入。'},
 {id:'gs-daway-card',card:'永豐 DAWAY VISA',pay:'LINE Pay',group:'gs25',base:2.5,bonus:gsBonus('gs-lp','gs-visa','gs-daway'),end:'2027-02-28',note:gsNote+' 不計 DAWAY GO 額外1.5%。'},
 {id:'gs-taishin-card',card:'台新 Richart（卡別未確認）',pay:'LINE Pay',group:'gs25',base:0,bonus:gsBonus('gs-lp','gs-taishin'),end:'2027-02-28',note:gsNote+' 保守不計原卡權益；若確定為 VISA，請啟用 VISA 方案。'},
 {id:'gs-taishin-visa',card:'台新 Richart VISA',pay:'LINE Pay',group:'gs25',base:0,bonus:gsBonus('gs-lp','gs-visa','gs-taishin'),end:'2027-02-28',optional:true,note:gsNote+' 確認持有 VISA 後啟用；保守不計原卡權益。'},
 {id:'lai-food',card:'聯邦賴點',pay:'LINE Pay',group:'food',base:3,bonus:otherBonus('food-lp','food-visa','food-lai'),end:'2027-03-31',note:'指定門市；電子帳單、綁定賴點卡、同意 LINE Pay 行銷政策；總量送完為止'},
 {id:'lai-shop',card:'聯邦賴點',pay:'LINE Pay',group:'shop',base:3,bonus:otherBonus('shop-visa','shop-lai'),end:'2027-03-31',note:'指定門市；電子帳單、綁定賴點卡、同意 LINE Pay 行銷政策；總量送完為止'},
 {id:'ctbc-food',card:'中信 LINE Pay JCB',pay:'LINE Pay',group:'food',base:2.8,bonus:otherBonus('food-lp','food-ctbc'),end:'2027-03-31',note:'指定吃喝門市；5% 共用＋7.2% 中信加碼；無 VISA 加碼。總量送完為止。'},
 {id:'ctbc-shop',card:'中信 LINE Pay JCB',pay:'LINE Pay',group:'shop',base:2.8,bonus:otherBonus('shop-ctbc'),end:'2027-03-31',note:'指定購物門市；2.2% 中信加碼；無 VISA 加碼。總量送完為止。'},
 {id:'daway-food',card:'永豐 DAWAY VISA',pay:'LINE Pay',group:'food',base:2.5,bonus:otherBonus('food-lp','food-visa','food-daway'),end:'2027-03-31',note:'指定吃喝門市；不計 DAWAY GO 1.5%；活動總量送完為止。'},
 {id:'daway-shop',card:'永豐 DAWAY VISA',pay:'LINE Pay',group:'shop',base:2.5,bonus:otherBonus('shop-visa','shop-daway'),end:'2027-03-31',note:'指定購物門市；不計 DAWAY GO 1.5%；活動總量送完為止。'},
 {id:'lai-lp',card:'聯邦賴點',pay:'LINE Pay',group:'all',base:3,bonus:[],end:'2027-06-30',note:'電子帳單、維持綁定；外幣一般消費。'},
 {id:'uniopen',card:'中信 uniopen',pay:'實體卡／Apple Pay／Google Pay／Samsung Pay',group:'all',base:3,bonus:[{p:3,cap:400}],end:'2027-06-30',note:'連結 uniopen 會員；限海外面對面交易，不適用 LINE Pay'},
 {id:'aov',card:'星展傳說對決',pay:'實體卡／Apple Pay／Samsung Pay',group:'all',base:1,bonus:[{p:4,cap:500}],end:'2027-06-30',note:'指定星展帳戶自動扣繳；入帳及帳單週期可能影響額度'},
 {id:'up',card:'玉山 Unicard UP選',pay:'實體卡／Apple Pay／Google Pay／Samsung Pay',group:'all',base:0,bonus:[{p:3.5,cap:5000}],end:'2027-06-30',note:'UP選已訂閱；3.5%加碼。確認玉山電子帳單及自扣後才計入1%基本回饋；其他指定通路共用額度'},
 {id:'lai-base',card:'聯邦賴點',pay:'實體卡',group:'all',base:3,bonus:[],end:'2027-06-30',note:'電子帳單、綁定 LINE Pay；海外基本回饋'}
];
const krMerchants=[
 ['CU','food'],['7-Eleven','food'],['emart24','food'],['KORAIL RETAIL','food'],['AREX','food'],['Chilamsagye 七岩四季','food'],['DAGIRANG DAKGALBI','food'],['HOWEONGADEUN','food'],['HWAONJEONG','food'],['K Korea Dakgalbi','food'],['OURHOME 機場美食街','food'],['FUZZY NAVEL','food'],['Space oneZ','food'],['BUSAN SUYEONG PORKSOUP','food'],['Egg Drop','food'],['SOMSOMKATSU','food'],['WONSAN SAENGGOGI','food'],['Yangga Sonmandu','food'],['Yoochun Naengmyeon','food'],['OSULLOC 雪綠茶','food'],['EDIYA COFFEE','food'],['CASA BUSANO','food'],['P.ARK','food'],['Knotted','food'],['iPAVES','food'],['Bricksand','food'],['Mother-in-Law Bagels','food'],
 ['EVERLAND 愛寶樂園','shop'],['樂天世界','shop'],['樂天百貨','shop'],['新世界百貨','shop'],['DOOTA','shop'],["I'Park Mall",'shop'],['樂天超市 LOTTE MART','shop'],['LOTTE SUPER','shop'],['樂天免稅店','shop'],['新羅免稅店','shop'],['新世界免稅店','shop'],['雪花秀 Sulwhasoo','shop'],['AMORE STORE 愛茉莉','shop'],['READY YOUNG 藥局','shop'],['鐘路友利藥局','shop'],['熊貓藥局','shop'],['hetras 香氛','shop'],['DAISO 大創','shop'],
 ['GS25','gs25'],['StoryWay','unknown'],['Olive Young','unknown'],['COEX','unknown'],['傳統市場','unknown'],['一般商店','unknown']
];
// Public shop locations; a listed brand is not proof that a particular branch participates.
const krBeautyStores=[
 {id:'seongsu-ready',group:'shop',zh:"有中文、英文、日文",tax:"現場退稅，有退稅機",coupon:"Creatrip 免費預約；當日出示憑證領 Dr.Melaxin 試用組，免預付、無須評論，送完為止。非現金折扣；1月到店前核對。",couponUrl:"https://creatrip.com/zh-TW/spot/15360",area:'聖水洞',merchant:'READY YOUNG 藥局',name:'READY YOUNG 聖水店',ko:'성수 레디영약국',address:'서울 성동구 성수일로6길 47',hours:'10:00–23:00',items:'藥妝、保養、保健食品、貼布',match:/保養|保濕|修護|面膜|護足|益生菌|保健|膠原|貼布|藥布|藥局|護膚|酸痛|護手/i},
 {id:'seongsu-hetras',group:'shop',zh:'未確認中文服務；旅遊資料列無中文服務',tax:'即時退稅未核實，結帳前詢問',coupon:'平台刊載滿 ₩70,000 贈固體香水＋珠飾，限量；未確認1月仍適用，不為贈品湊單。',couponUrl:'https://www.k-beautystation.com/zh-TW/stores/92',area:'聖水洞',merchant:'hetras 香氛',name:'hetras 聖水店',ko:'헤트라스 성수점',address:'서울 성동구 연무장길 68',hours:'11:00–22:00',items:'香氛、擴香、護手霜',match:/香氛|香水|擴香|護手/i},
 {id:'gwangjang-woori',group:'shop',zh:"有中文、英文、日文",tax:"現場退稅，無自助退稅機，由櫃檯協助",coupon:"Creatrip 免費預約；當日出示憑證領 Dr.Melaxin 試用組，免預付、無須評論，送完為止。非現金折扣；1月到店前核對。",couponUrl:"https://creatrip.com/zh-TW/spot/15770",area:'廣藏市場',merchant:'鐘路友利藥局',name:'鐘路友利藥局',ko:'종로우리약국',address:'서울 종로구 종로 202 1층',hours:'週一至六 08:00–21:00；週日 09:00–20:00',items:'貼布、益生菌、保健食品、藥局保養；北2門附近',match:/保養|保濕|修護|面膜|護足|益生菌|保健|膠原|貼布|藥布|藥局|護膚|酸痛|護手/i},
 {id:'myeongdong-ready',group:'shop',zh:"有中文、英文、日文",tax:"現場退稅，有退稅機",coupon:"Creatrip 免費預約；當日出示憑證領 Dr.Melaxin 試用組，免預付、無須評論，送完為止。非現金折扣；1月到店前核對。",couponUrl:"https://creatrip.com/zh-TW/spot/15182",area:'明洞',merchant:'READY YOUNG 藥局',name:'READY YOUNG 明洞店',ko:'명동 레디영약국',address:'서울 중구 명동8나길 7',hours:'10:00–00:30',items:'藥妝、保養、面膜、保健食品',match:/保養|保濕|修護|面膜|護足|益生菌|保健|膠原|貼布|藥布|藥局|護膚|酸痛|護手/i},
 {id:'myeongdong-panda',group:'shop',zh:"有中文、英文、日文",tax:"現場退稅，無自助退稅機，由櫃檯協助",coupon:"Creatrip 免費預約；當日出示憑證領 Dr.Melaxin 試用組，免預付、無須評論，送完為止。非現金折扣；1月到店前核對。",couponUrl:"https://creatrip.com/zh-TW/spot/15769",area:'明洞',merchant:'熊貓藥局',name:'熊貓藥局',ko:'판다약국',address:'서울 중구 명동7길 13 1층 105호',hours:'10:30–23:00',items:'保健食品、藥妝、面膜；可比價',match:/保養|保濕|修護|面膜|護足|益生菌|保健|膠原|貼布|藥布|藥局|護膚|酸痛|護手/i},
 {"id":"myeongdong-oy","area":"明洞","merchant":"Olive Young","group":"unknown","name":"Olive Young 明洞 Global Town","ko":"올리브영 명동 타운","address":"서울 중구 명동길 53 1~2층","hours":"10:00–22:30（關店前10分鐘停止入場）","items":"1F 保養、面膜；2F 護髮、身體保養、保健食品","zh":"有中文服務報導；當班人員依現場","tax":"有退稅服務；出示護照、確認即時退稅","coupon":"韓國購物季 2026/12/23–2027/2/13：到明洞街14號 Noon Square 1F 歡迎中心（11:00–20:00）領滿 ₩100,000 折5%券，最多折 ₩20,000，限量；結帳前確認可否併用。","couponUrl":"https://en.koreagrandsale.co.kr/welcomecenter_seoul","couponMap":"서울 중구 명동길 14 Noon Square","infoUrl":"https://myeongdongtown.oliveyoung.com/"},
 {"id":"myeongdong-daiso","area":"明洞","merchant":"DAISO 大創","group":"shop","name":"DAISO 大創明洞站店","ko":"다이소 명동역점","address":"서울 중구 퇴계로 134-1","hours":"10:00–22:00；以門市公告為準","items":"平價日用品、保暖用品、大創聯名保養品","zh":"未確認中文專人；可出示商品照片","tax":"有退稅服務；即時退稅方式請結帳前確認","coupon":"未查得適用2027年1月的專屬折扣券；不預先計入優惠。","infoUrl":"https://english.visitkorea.or.kr/svc/whereToGo/locIntrdn/rgnContentsView.do?vcontsId=146975"},
];
const krBeautyArea=(title,area)=>({COEX:/coex/i,'聖水洞':/聖水|성수|seongsu/i,'廣藏市場':/廣藏|광장시장|gwangjang/i,'明洞':/明洞|명동|myeongdong/i}[area]?.test(title)||false);
function krBeautyVisited(p){if(!krActive(p))return [];return krBeautyStores.filter(s=>p.records.some(d=>d.type==='day'&&(d.stops||[]).some(x=>!isTravelLeg(x)&&krBeautyArea(x.title,s.area))))}
function krBeautyRow(p,s,showPayment=true){let best=showPayment?krCandidates(p,s.merchant,0,krDate(p))[0]:null;return '<div class="kr-option"><div class="row"><b>'+esc(s.name)+'</b>'+(showPayment?tag(best?best.rate.toFixed(1).replace(/\.0$/,'')+'%':'—','green'):'')+'</div><small>'+esc(s.items)+'</small><small>'+esc(s.ko)+' · '+esc(s.hours)+'</small><small>'+esc(s.address)+'</small>'+(showPayment?'<small>付款：'+esc(best?krRuleLabel(best.r)+' · '+best.r.pay:'待確認')+(s.group==='shop'?'（指定門市資格待確認）':'')+'</small>':'')+'<div class="row actions">'+link('Naver 地圖','https://map.naver.com/p/search/'+encodeURIComponent(s.ko+' '+s.address))+(showPayment?button('付款比較','krshop:'+s.id):'')+'</div><details><summary>中文、退稅及優惠</summary><small>中文：'+esc(s.zh)+'</small><small>退稅：'+esc(s.tax)+'</small><small>優惠：'+esc(s.coupon)+'</small><div class="row actions">'+(s.couponUrl?link(s.couponUrl.includes('creatrip')?'免費預約／贈品':'優惠資訊',s.couponUrl):'')+(s.couponMap?link('領券地圖','https://map.naver.com/p/search/'+encodeURIComponent(s.couponMap)):'')+(s.infoUrl?link('店家資訊',s.infoUrl):'')+'</div></details></div>'}
function krBeautyBlock(p,stores,title='順路採買店家',showPayment=true){if(!stores.length)return '';return '<details class="kr-card card thin"><summary><b>'+esc(title)+'</b> · '+stores.length+' 間</summary><small>商品庫存及門市營業狀況待確認；依自由活動時間選逛。資訊查核：2026/12/31。優惠需核對效期、名額及併用條件。</small>'+stores.map(s=>krBeautyRow(p,s,showPayment)).join('')+'<small>退稅：符合資格的商品，同店單筆滿 ₩15,000，出示護照正本；即時退稅單筆低於 ₩1,000,000、旅程合計不超過 ₩5,000,000。實際依門市。</small>'+link('韓國退稅官方說明','https://english.visitkorea.or.kr/svc/contents/contentsView.do?vcontsId=140736')+'</details>'}
function krBeautyStop(p,d,x){if(!krActive(p)||!d||isTravelLeg(x))return '';return krBeautyBlock(p,krBeautyStores.filter(s=>d.stops.find(y=>!isTravelLeg(y)&&krBeautyArea(y.title,s.area))===x),'順路採買店家',false)}
function krBeautyShopping(p){return krBeautyBlock(p,krBeautyVisited(p),'行程周邊採買店家｜中文・退稅・優惠')}
function krProductPlan(p,r){
 if(!krActive(p)||!r||['不購買','已購買','已到訪'].includes(r.status)||r.shopOwner==='已排除')return null;
 let c=shopChannelTags(r),n=[r.title,r.ko].filter(Boolean).join(' '),stores=krBeautyVisited(p),by=(...ids)=>ids.map(id=>stores.find(x=>x.id===id)).filter(Boolean);
 const plan=(label,ids,note,merchant='')=>({label,stores:by(...ids),note,merchant:merchant||by(...ids)[0]?.merchant||''});
 const pharmacy=['gwangjang-woori','myeongdong-panda','seongsu-ready','myeongdong-ready'];
 if(/廣藏.*棉被|棉被.*廣藏/i.test(n)||c.includes('廣藏市場'))return plan('廣藏市場（原指定攤位）',[],'市場以店家收款方式為準，備韓元現金；退稅、中文與優惠待確認。');
 if(c.includes('大創')||/×\s*DAISO|鞋墊型暖暖包/i.test(n))return plan('DAISO 明洞站店',['myeongdong-daiso'],'大創聯名及指定平價用品優先；庫存、退稅以現場為準。');
 if(/LACTO.?FIT|락토핏|樂多飛/i.test(n))return plan('Olive Young；藥局比價',['myeongdong-oy','gwangjang-woori','myeongdong-panda'],'Olive Young 官網有 LACTO-FIT 品牌館；藥局可詢價，同款、包數及庫存須確認。');
 if(/3WB.*(護足|足霜|高雲足)|高雲足|고운발/i.test(n))return plan('鐘路友利藥局；熊貓藥局備選',pharmacy,'紅盒原款請出示照片詢問；各店庫存尚未確認。');
 if(c.includes('藥局')||(/酸痛貼布|酸痛藥布|藥膏|眼藥水|粉刺凝膠|益生菌|膠原蛋白保健/i.test(n)&&!c.includes('Olive Young')))return plan('鐘路友利藥局；熊貓藥局備選',pharmacy,'先詢價；保養諮詢可選 READY YOUNG。特定品項庫存未核實，藥品請向藥師確認。');
 if(c.includes('Olive Young')||/AESTURA|ILLIYOON|Torriden|UNOVE|S\.NATURE|ilso|La[’']dor|MEDIPEEL|MEDIHEAL|LABO-H|lilyeve|STEAMBASE|Dr\. Reju-All|epais/i.test(n))return plan('Olive Young 明洞 Global Town',['myeongdong-oy'],'依原指定通路集中採買；確認同款容量及門市庫存，先領購物季優惠券。');
 let cv=c.find(x=>/便利商店/.test(x));
 if(cv||/首爾牛乳咖啡|延世牛奶鮮奶油麵包|Pokopia|寶可夢.*冰/i.test(n)){
  let merchant=cv?.startsWith('CU')||/延世牛奶|Pokopia|寶可夢|首爾牛乳咖啡/.test(n)?'CU':cv?.replace(' 便利商店','')||'';
  if(merchant==='便利商店')merchant='';
  return plan(merchant?merchant+' 便利商店':'CU／7-Eleven／emart24',[],'依品牌及貨架庫存順路購買；一般未達退稅門檻，中文服務及門市促銷待確認。',merchant||'CU');
 }
 if(c.includes('超市'))return plan('韓國超市／LOTTE MART',[],'依順路店家與實際庫存；指定門市 LINE Pay 付款有加碼，先確認店家。','樂天超市 LOTTE MART');
 if(c.includes('團體彩妝站'))return plan('團體彩妝站（非必要）',[],'只買真正需要的產品；品牌、店名、中文服務、退稅及折扣以現場為準。','一般商店');
 if(/Standard Bread/i.test(n))return plan('Standard Bread 聖水店',[],'原指定店家；商品庫存、中文服務、退稅及優惠未確認。','一般商店');
 if(/MAMMOTH COFFEE/i.test(n))return plan('MAMMOTH COFFEE（聖水／明洞順路）',[],'門市及飲品供應待確認。','一般商店');
 if(/hetras/i.test(n))return plan('hetras 聖水店',['seongsu-hetras'],'選逛，先確認贈品及退稅。');
 if(/頭皮|養髮|護髮|面膜|保濕|精華液/.test(n))return plan('Olive Young 明洞先找',['myeongdong-oy'],'依品類推估通路，非已核實上架；出示原商品照片，必要時詢問藥局。');
 return plan('依原購物通路／現場確認',[],'這項尚無可靠的指定店家或庫存資料，不另猜測。');
}
function krProductHint(p,r){if(shopStatus(r)!=='預計購買')return '';let q=krProductPlan(p,r);return q?'<small class="kr-hint">建議：'+esc(q.label)+'</small>':''}
function krBeautyProduct(p,r){let q=krProductPlan(p,r);if(!q)return '';return '<section class="kr-card"><h3>建議購買地點</h3><b>'+esc(q.label)+'</b><p class="muted">'+esc(q.note)+'</p>'+(q.merchant?krSuggestText(p,q.merchant):'')+krBeautyBlock(p,q.stores,'店家資訊・中文・退稅・優惠')+'</section>'}
function krOpenStore(id){let s=krBeautyStores.find(x=>x.id===id);if(!s)return;shoppingReturn=null;settingsOpen=false;close();page=3;sub[3]=2;edit=false;render();scrollTopMain();let f=$('#kr-shop');if(f){f.value=s.name;let d=$('#kr-comparison');if(d)d.open=true;f.dispatchEvent(new Event('input',{bubbles:true}));d?.scrollIntoView({block:'start',behavior:'auto'})}}
const krActive=p=>p?.currency==='KRW'&&p?.base==='TWD'&&p?.start<='2027-06-30'&&p?.end>='2027-01-01';
const krNorm=s=>String(s||'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
function krGroup(name){let n=krNorm(name);if(!n)return'unknown';if(/gs25/.test(n))return'gs25';let specific=krBeautyStores.find(s=>[s.name,s.ko].some(k=>krNorm(k)===n||n.includes(krNorm(k))));if(specific)return specific.group||'shop';if(/readyyoung|레디영|종로우리약국|판다약국|hetras|헤트라스|innisfree|이니스프리|daiso|다이소/.test(n))return'shop';let hit=krMerchants.find(([s])=>{let k=krNorm(s);return k===n||(s==='CU'?/^cu(?:\s|便利|$)/i.test(String(name)):k.length>=4&&n.includes(k))});if(hit)return hit[1];if(/愛寶樂園|everland/i.test(name))return'shop';return'unknown'}
function krOptions(p){let list=[...krMerchants.map(x=>x[0]),...krBeautyStores.map(s=>s.name),...p.records.filter(x=>['day','place','food','hotel'].includes(x.type)).flatMap(x=>x.type==='day'?(x.stops||[]).filter(s=>!isTravelLeg(s)).map(s=>s.title):[x.title])];return [...new Set(list.filter(Boolean))]}
function krTwd(r){return Number(r.postedTwd)>0?Number(r.postedTwd):r.currency==='TWD'?Number(r.amount)||0:r.currency==='KRW'&&Number(r.rate)>0?Number(r.amount)/Number(r.rate):0}
function krMonth(date){return String(date||'').slice(0,7)}
function krBucketUsed(p,b,date,exclude=''){
 let month=krMonth(date),limit=b.cap*100/b.p;
 if(p.rewardDisabled?.includes(b.key))return limit;
 let oldKey=b.key.startsWith('food-')?'lai-food':b.key.startsWith('shop-')?'lai-shop':'';
 let legacy=oldKey&&/-(lp|visa|lai)$/.test(b.key)?Number(p.rewardPrior?.[month]?.[oldKey])||0:0;
 let prior=p.rewardPrior?.[month]?.[b.key]??legacy;
 return Math.max(0,Number(prior)||0)+p.records.filter(r=>r.type==='expense'&&r.id!==exclude&&krMonth(r.date)===month&&krRules.some(rule=>rule.id===r.rewardRule&&rule.bonus.some(x=>x.key===b.key))).reduce((sum,r)=>sum+krTwd(r),0)
}
function krRuleEnabled(p,r){return r.optional?!!p.rewardEnabled?.includes(r.id):!p.rewardDisabled?.includes(r.id)}
function krUsed(p,rule,date,exclude=''){if(rule.bonus.some(b=>b.key))return Object.fromEntries(rule.bonus.map(b=>[b.key,krBucketUsed(p,b,date,exclude)]));return Math.max(0,Number(p.rewardPrior?.[krMonth(date)]?.[rule.id])||0)+p.records.filter(r=>r.type==='expense'&&r.id!==exclude&&r.rewardRule===rule.id&&krMonth(r.date)===krMonth(date)).reduce((s,r)=>s+krTwd(r),0)}
function krCalc(rule,amount,used){
 amount=Math.max(0,Number(amount)||0);
 let parts=rule.bonus.map(b=>{let spent=Math.max(0,Number(typeof used==='object'?used[b.key]:used)||0);return {...b,remaining:Math.max(0,b.cap*100/b.p-spent)}});
 let active=parts.filter(b=>b.remaining>1e-7),remaining=active.length?Math.min(...active.map(b=>b.remaining)):rule.bonus.length?0:Infinity;
 let nextRate=rule.base+active.reduce((sum,b)=>sum+b.p,0);
 let after=rule.base+active.filter(b=>b.remaining>remaining+1e-7).reduce((sum,b)=>sum+b.p,0);
 let bonus=parts.reduce((sum,b)=>sum+Math.min(amount,b.remaining)*b.p/100,0),gross=amount*rule.base/100+bonus;
 return {remaining,gross,net:gross-amount*.015,rate:amount?gross/amount*100:nextRate,nextRate,after,parts}
}
function krEffectiveRule(p,r){return r.id==='up'&&p.rewardEnabled?.includes('up-full-base')?{...r,base:1}:r}
function krCandidates(p,merchant,amount,date,exclude='',accept='any'){if(accept==='cash')return [];let group=krGroup(merchant);return krRules.filter(r=>date>='2027-01-01'&&date<=r.end&&(r.group==='all'||r.group===group)&&!(accept==='physical'&&r.pay==='LINE Pay')&&!(accept==='lp'&&r.pay!=='LINE Pay')&&krRuleEnabled(p,r)).map(r=>krEffectiveRule(p,r)).map(r=>({r,...krCalc(r,amount,krUsed(p,r,date,exclude))})).sort((a,b)=>Math.abs(b.rate-a.rate)>1e-7?b.rate-a.rate:(b.remaining-a.remaining)||0)}
function krDate(p){let t=today();return t<p.start?p.start:t>p.end?p.end:t}
function krNumber(n){return Number.isFinite(n)?fmt(n):'無上限'}
function krRuleLabel(r){return r.card+(r.group==='gs25'?'・GS25':r.group==='food'?'・吃喝':r.group==='shop'?'・購物':'')}
function krAdvice(p,merchant,amount,date,exclude='',accept='any',interactive=false){let candidates=krCandidates(p,merchant,amount,date,exclude,accept);if(!candidates.length)return '<p class="muted">沒有適用的已確認方案，請使用現金或確認店家付款方式。</p>';return candidates.map((x,i)=>'<div class="kr-option '+(i===0?'kr-best':'')+'"><div class="row"><b>'+esc(krRuleLabel(x.r))+'</b><strong>'+x.rate.toFixed(2).replace(/\.?0+$/,'')+'%</strong></div><div class="kr-pay">'+esc(x.r.pay)+'</div>'+krStatusMarkup(p,x)+'<small>下一段剩 NT$'+krNumber(x.remaining)+(Number(p.rate)>0&&Number.isFinite(x.remaining)?'／約 ₩'+fmt(x.remaining*p.rate):'')+'；下一段用完後 '+x.after.toFixed(2).replace(/\.?0+$/,'')+'%；全部加碼用完 '+x.r.base+'%'+(amount>0?' · 預估淨回饋 NT$'+fmt(x.net):'')+'</small><small>'+esc(x.r.note)+'</small>'+(interactive?'<button type="button" data-kr-pick="'+x.r.id+'">使用此方案</button>':'')+'</div>').join('')}
function krSuggestText(p,title){if(!krActive(p))return'';let group=krGroup(title),x=krCandidates(p,title,0,krDate(p))[0];if(!x)return'';return '<div class="kr-hint">'+tag(group==='unknown'?'一般付款｜門市待確認':'指定品牌｜門市待確認','green')+' '+esc(krRuleLabel(x.r))+' '+x.rate.toFixed(1).replace(/\.0$/,'')+'% · '+esc(x.r.pay)+'</div>'}
function krStatus(p,x){
 if(!x||!x.r.bonus.length)return null;
 if(x.remaining===0)return {text:'加碼額滿',cls:'full'};
 if(x.parts?.some(b=>b.key&&p.rewardDisabled?.includes(b.key)))return {text:'部分活動已額滿',cls:'warn'};
 let active=x.parts?.filter(b=>b.remaining>1e-7)||[];
 if(active.some(b=>b.remaining<=b.cap*100/b.p*.2))return {text:'即將額滿',cls:'warn'};
 if(x.parts?.some(b=>b.remaining<=1e-7))return {text:'部分加碼已滿',cls:'warn'};
 return null;
}
function krStatusMarkup(p,x){let s=krStatus(p,x);return s?'<span class="kr-status '+s.cls+'">'+esc(s.text)+'</span>':''}
// Public emart24 branches and coupon terms. Personal coupon redemption stays in LINE Pay.
function krEmartStops(p){
 if(!krActive(p))return [];
 const branches=[
  {area:'明洞',name:'emart24 K-FOOD LAB 明洞店',ko:'이마트24 K-FOOD LAB 명동점',address:'서울 중구 남산동3가 13-4',hours:'24小時（以門市公告為準）',note:'明洞站1、2號出口之間；兩層樓特色超商，泡麵、美食與特色商品。優先順路逛。',source:'https://www.shinsegaegroupnewsroom.com/emart24-k-food-lab-myeongdong/'},
  {area:'聖水洞',name:'emart24 聖水站店',ko:'이마트24 R성수역점',address:'서울 성동구 성수이로 113',hours:'07:00–23:00（以門市公告為準）',note:'聖水洞散策時順路備選；不必特地繞路。'}
 ];
 return branches.map(s=>({...s,day:p.records.find(d=>d.type==='day'&&(d.stops||[]).some(x=>!isTravelLeg(x)&&krBeautyArea(x.title,s.area)))?.date})).filter(s=>s.day);
}
function krEmartGuide(p,payment=false){
 if(!krActive(p))return '';
 const stores=krEmartStops(p),date=krDate(p),coupon=date>='2027-01-01'&&date<='2027-03-31';
 if(!stores.length&&!payment)return '';
 let branches=stores.map(s=>'<div class="kr-option"><div class="row"><b>'+esc(s.name)+'</b>'+tag(s.day.slice(5).replace('-','/')+'・'+s.area,'green')+'</div><small>'+esc(s.note)+'</small><small>'+esc(s.ko)+' · '+esc(s.hours)+'</small><small>'+esc(s.address)+'</small><div class="row actions">'+link('Naver 地圖','https://map.naver.com/p/search/'+encodeURIComponent(s.ko+' '+s.address))+(s.source?link('店家資訊',s.source):'')+'</div></div>').join('');
 let body=(payment&&coupon?'<div class="kr-option"><div class="row"><b>單筆滿 ₩20,000</b><strong>折 ₩1,500</strong></div><small>折後 ₩18,500（原價剛好 ₩20,000）｜效期 2027/01/01–03/31（韓國時間）。</small><small>結帳前先在 LINE Pay「我的優惠券」出示並確認指定門市可用，再選聯邦賴點卡付款；若加碼已滿請依付款速查比較。勿為湊單而多買。</small><small>優惠券與25%回饋是否可併用尚未確認；折抵部分不計回饋，實際依結帳與活動規則。記帳填寫折抵後實付韓元。</small></div>':'')+(branches?'<small>順路門市（是否適用優惠券請於結帳前確認）</small>'+branches:'');
 if(!body)return '';
 return '<details class="kr-emart-guide'+(payment?'':' kr-card card thin')+'"><summary><b>'+(payment&&coupon?'emart24 優惠券｜滿 ₩20,000 折 ₩1,500':'emart24 順路採買門市')+'</b></summary>'+body+'</details>';
}
function krQuickTable(p){
 const groups=[
 ['便利商店',[['CU','CU'],['7-Eleven','7-Eleven'],['emart24','emart24'],['GS25','GS25'],['StoryWay','StoryWay']]],
 ['美妝／藥局／生活用品',[['Olive Young','Olive Young'],['DAISO 大創（指定門市）','DAISO 大創'],...krBeautyVisited(p).filter(s=>!['myeongdong-oy','myeongdong-daiso'].includes(s.id)).map(s=>[s.name+'（指定門市）',s.name])]],
 ['景點／百貨／購物',[['愛寶樂園（指定門市）','EVERLAND 愛寶樂園'],['樂天百貨（指定門市）','樂天百貨'],['新世界百貨（指定門市）','新世界百貨'],['樂天超市（指定門市）','樂天超市 LOTTE MART'],['COEX','COEX']]],
 ['餐飲／其他',[['EDIYA COFFEE（指定門市）','EDIYA COFFEE'],['Egg Drop（指定門市）','Egg Drop'],['廣藏市場','傳統市場'],['其他一般商店','一般商店']]]
 ];
 let date=krDate(p);
 const rows=groups.map(([group,stores])=>'<tr class="kr-group-row"><th colspan="3" scope="colgroup">'+esc(group)+'</th></tr>'+stores.map(([label,merchant])=>{
  const candidates=krCandidates(p,merchant,0,date),best=candidates[0],lp=best?.r.pay==='LINE Pay',market=merchant==='傳統市場',rate=best?best.rate.toFixed(1).replace(/\.0$/,'')+'%':'—';
  const initial=krCandidates({...p,rewardPrior:{},records:[],rewardDisabled:p.rewardDisabled?.filter(k=>!krGsBuckets.some(b=>b.key===k))},merchant,0,date)[0];
  const changed=initial&&best&&initial.r.id!==best.r.id&&initial.rate>best.rate+1e-7;
  const cap=best&&Number.isFinite(best.remaining)&&best.remaining>0?'<small class="kr-cap"><span>剩餘</span><span class="kr-cap-amount">'+(Number(p.rate)>0?'₩'+fmt(best.remaining*p.rate):'NT$'+fmt(best.remaining))+'</span></small>':best&&best.remaining===Infinity?'<small class="kr-cap">無上限</small>':'';
  return '<tr class="kr-shop-row"><th scope="row"><button type="button" class="kr-table-store" data-kr-shop="'+esc(merchant)+'">'+esc(label)+'</button>'+(merchant==='7-Eleven'?kr7GuideButton():'')+(merchant==='emart24'&&date>='2027-01-01'&&date<='2027-03-31'?'<small class="kr-coupon-hint">滿 ₩20,000 折 ₩1,500</small>':'')+'</th><td class="kr-payment-cell">'+(best?'<span class="kr-pay-chip '+(lp?'kr-lp':'kr-cardpay')+'">'+(lp?'LINE Pay':'實體／感應')+'</span><b>'+esc(best.r.card)+'</b>':'待確認')+(market?'<small>不收卡則用現金</small>':'')+(changed?'<small class="kr-status full">原高回饋已降低，改用此卡</small>':'')+'</td><td class="kr-rate-cell">'+esc(rate)+cap+krStatusMarkup(p,best)+'</td></tr>';
 }).join('')).join('');
 return card('<h3>商店付款速查</h3><p class="muted">找到店家，看支付方式與推薦卡片；點店名可比較其他卡片。</p><details class="kr-bind"><summary>出國前 LINE Pay 綁卡清單</summary><ul><li>聯邦賴點卡（預設付款卡）</li><li>中信 LINE Pay JCB（備用）</li><li>玉山 Unicard（一般實體刷卡優先）</li><li>永豐 DAWAY VISA</li><li>台新 Richart（選擇性備用）</li></ul><small>同意 LINE Pay 行銷資訊提供政策、開啟定位服務。中信 uniopen 帶實體卡，無須為此活動綁定。</small></details>'+krEmartGuide(p,true)+kr7GuideButton()+'<table class="kr-table kr-store-table"><thead><tr><th scope="col">商店／景點</th><th scope="col">如何付款</th><th scope="col">回饋／剩餘</th></tr></thead><tbody>'+rows+'</tbody></table><small>回饋及額度依本月已記帳更新。LINE Pay 指定門市需現場確認；若無法使用 LINE Pay，點店名選擇只收實體／感應卡，比較目前最佳卡片。活動總量送完為止，需手動標記。</small>','kr-card kr-table-card');
}
function krGsPanel(p,month,date){
 if(date>'2027-02-28')return '';
 return card('<h3>GS25 專屬額度｜'+month+'</h3><small>同一 LINE Pay 帳號的 LINE Pay／VISA 加碼皆跨卡共用；各銀行加碼另計。與吃喝及購物活動分開記帳。額滿後可取消勾選對應加碼。</small>'+krGsBuckets.filter(b=>b.key!=='gs-ctbc').map(b=>{let used=krBucketUsed(p,b,date),limit=b.cap*100/b.p,remaining=Math.max(0,limit-used);return '<div class="kr-option"><div class="row"><b>'+esc(b.label)+'</b><strong>'+b.p+'%</strong></div><progress max="'+limit+'" value="'+Math.min(used,limit)+'"></progress><small>剩 NT$'+fmt(remaining)+(p.rate?'／約 ₩'+fmt(remaining*p.rate):'')+'；上限 '+b.cap+' 點；總量 '+esc(b.total)+'</small><label>本月 APP 以外已用（台幣）<input type="number" min="0" step="any" data-kr-prior="'+b.key+'" value="'+esc(p.rewardPrior?.[month]?.[b.key]||0)+'"></label><label class="check"><input data-kr-enabled="'+b.key+'" type="checkbox" '+(!p.rewardDisabled?.includes(b.key)?'checked':'')+'>活動仍有名額</label></div>'}).join('')+'<details><summary>納入 GS25 卡片及設定</summary>'+krRules.filter(r=>r.group==='gs25').map(r=>'<label class="check"><input data-kr-enabled="'+r.id+'" type="checkbox" '+(krRuleEnabled(p,r)?'checked':'')+'>'+esc(r.card)+(r.optional?'（僅確認 VISA 時勾選）':'')+'</label>').join('')+'<small>台新原卡回饋未確認，試算中不計；若確認 VISA，請取消卡別未確認方案。</small></details>'+link('GS25 LINE Pay 官方活動','https://web-tw-pay.line.me/cms/event/template1.3/83dd5098-be37-406d-97b0-1016cbb6d845')+link('永豐 DAWAY 官方權益','https://bank.sinopac.com/sinopacBT/webevents/2024_DAWAY/index.html')+link('中信 LINE Pay 卡官方權益','https://www.ctbcbank.com/content/dam/minisite/long/creditcard/LINEPay/notice.html'),'kr-card')
}
function krQuestion(p){
 return card('<details id="kr-comparison" open><summary><b>結帳問答｜推薦怎麼付</b></summary><div class="kr-question"><label><b>1. 你在哪間店？</b><input id="kr-shop" list="kr-guide-options" placeholder="選擇或輸入店家" autocomplete="off"></label><datalist id="kr-guide-options">'+krOptions(p).map(s=>'<option value="'+esc(s)+'"></option>').join('')+'</datalist><div class="kr-quick-choices">'+['GS25','CU','7-Eleven','emart24','Olive Young','DAISO 大創','一般商店','傳統市場'].map(s=>'<button type="button" data-kr-choice="'+esc(s)+'">'+esc(s)+'</button>').join('')+'</div><label><b>2. 店家接受什麼付款？</b><select id="kr-accept"><option value="any">不知道／兩種都收</option><option value="physical">只收實體卡／感應</option><option value="lp">只收 LINE Pay</option><option value="cash">只收現金</option></select></label><label><b>3. 這筆實付多少韓元？</b><input id="kr-amount" type="number" min="0" step="1" inputmode="numeric" placeholder="例如 25000（可先不填）"></label><div id="kr-results" aria-live="polite">'+krQuestionResult(p,'',0,'any')+'</div></div></details>','kr-card kr-question-card')
}
function krQuestionResult(p,shop,won,accept){
 if(!shop.trim())return '<p class="muted">先選店家，就會出現付款建議。</p>';
 if(accept==='cash')return '<div class="kr-option kr-best"><h3>使用現金（韓元）</h3><p>沒有信用卡回饋。</p>'+(won>0?'<button type="button" data-kr-book="cash">付款後去記帳</button>':'')+'</div>';
 let amount=p.rate>0?won/p.rate:0,date=krDate(p),list=krCandidates(p,shop,amount,date,'',accept),best=list[0];
 if(!best)return '<p>此店尚無適用的已確認付款方案。</p>';
 let rate=best.rate.toFixed(2).replace(/\.?0+$/,''),lp=best.r.pay==='LINE Pay',remain=Number.isFinite(best.remaining)?'₩'+fmt(best.remaining*p.rate):'無上限',after=best.after.toFixed(2).replace(/\.?0+$/,'');
 return '<div class="kr-option kr-best kr-answer"><small>這筆優先使用</small><h3>'+esc(best.r.card)+'</h3><div class="kr-answer-line"><span class="kr-pay-chip '+(lp?'kr-lp':'kr-cardpay')+'">'+(lp?'LINE Pay 掃碼':'實體卡／感應')+'</span><strong>'+rate+'%</strong></div>'+krStatusMarkup(p,best)+(won>0&&p.rate>0?'<div class="kr-answer-money"><b>預估回饋 NT$'+fmt(best.gross)+'</b><small>扣除估計1.5%手續費後 NT$'+fmt(best.net)+'</small></div>':'<small>輸入金額後比較整筆回饋。</small>')+'<small>目前高回饋剩餘 '+remain+'；下一段 '+after+'%</small>'+(won>0&&p.rate>0&&Number.isFinite(best.remaining)?'<small>本筆後此段剩 ₩'+fmt(Math.max(0,best.remaining*p.rate-won))+'</small>':'')+(krNorm(shop).includes('emart24')?'<small>若使用滿 ₩20,000 折 ₩1,500 券，請輸入折扣後實付金額。</small>':'')+(lp&&accept==='any'?'<small>先確認該門市接受 LINE Pay 且符合活動資格。</small>':'')+(lp&&krGroup(shop)==='unknown'?'<small>一般 LINE Pay 僅估基本回饋，不假設指定優惠。</small>':'')+(won>0&&p.rate>0?'<button type="button" class="primary" data-kr-book="'+best.r.id+'">付款後去記帳</button>':'')+(krNorm(shop).includes('7eleven')?kr7GuideButton():'')+'</div>'+ (list.length>1?'<details><summary>其他卡片與回饋比較</summary>'+krAdvice(p,shop,amount,date,'',accept)+'</details>':'')+'<small>回饋依已記帳與手動登錄的外部額度估算；活動總量需現場確認。</small>';
}
function krRefreshQuestion(p){let m=$('#kr-shop')?.value||'',a=Math.max(0,Number($('#kr-amount')?.value)||0),v=$('#kr-accept')?.value||'any',out=$('#kr-results');if(out)out.innerHTML=krQuestionResult(p,m,a,v)}
function krOtherPanel(p,month,date){
 let buckets=krOtherBuckets.map(b=>{let used=krBucketUsed(p,b,date),limit=b.cap*100/b.p;return '<div class="kr-option"><div class="row"><b>'+esc(b.label)+'</b><strong>'+b.p+'%</strong></div><progress max="'+limit+'" value="'+Math.min(used,limit)+'"></progress><small>剩 NT$'+fmt(Math.max(0,limit-used))+'；上限 '+b.cap+' 點</small><label>本月 APP 以外已用（台幣）<input type="number" min="0" step="any" data-kr-prior="'+b.key+'" value="'+esc(p.rewardPrior?.[month]?.[b.key]??( /-(lp|visa|lai)$/.test(b.key)?p.rewardPrior?.[month]?.[b.key.startsWith('food-')?'lai-food':'lai-shop']||0:0))+'"></label><label class="check"><input data-kr-enabled="'+b.key+'" type="checkbox" '+(!p.rewardDisabled?.includes(b.key)?'checked':'')+'>活動仍有名額</label></div>'}).join('');
 let cards=krRules.filter(r=>r.group==='all'&&r.bonus.length).map(r=>{let used=krUsed(p,r,date),c=krCalc(krEffectiveRule(p,r),0,used),limit=Math.min(...r.bonus.map(b=>b.cap*100/b.p));return '<div class="kr-option"><div class="row"><b>'+esc(krRuleLabel(r))+'</b><small>'+esc(r.pay)+'</small></div><progress max="'+limit+'" value="'+Math.min(used,limit)+'"></progress><small>剩 NT$'+fmt(c.remaining)+(p.rate?'／約 ₩'+fmt(c.remaining*p.rate):'')+' · 超額 '+krEffectiveRule(p,r).base+'%</small><label>本月 APP 以外已用（台幣）<input type="number" min="0" step="any" data-kr-prior="'+r.id+'" value="'+esc(p.rewardPrior?.[month]?.[r.id]||0)+'"></label><label class="check"><input data-kr-enabled="'+r.id+'" type="checkbox" '+(!p.rewardDisabled?.includes(r.id)?'checked':'')+'>符合條件／納入建議</label></div>'}).join('');
 return card('<details><summary><b>其他回饋額度｜'+month+'</b></summary><small>LINE Pay／VISA 共用額度不因換卡重置；銀行加碼獨立計算。</small>'+buckets+cards+'<small>星展帳單週期與其他共用通路可能影響額度。未確認的其他銀行不列入。</small>'+detail('綁定與使用條件',krRules.map(r=>'<p><b>'+esc(krRuleLabel(r))+'</b> '+esc(r.note)+'</p>').join('')+link('聯邦指定門市','https://activity.ubot.com.tw/aws_act/2027/2027q1linepay_korea/index.htm')+link('中信權益','https://mkt.ctbcbank.com/long/creditcard/N2025052600033_01/search.html')+link('玉山權益','https://event.esunbank.com.tw/credit/unicard/index.html'))+'</details>','kr-card')
}
// The packing template only changes the current eligible project's local records.
const krCarryCards=[
 {id:'kr-carry-uniopen',title:'中信 uniopen 聯名卡',match:/uniopen|openpoint/},
 {id:'kr-carry-lai',title:'聯邦賴點卡 VISA',match:/聯邦.*賴點|賴點.*聯邦/},
 {id:'kr-carry-aov',title:'星展傳說對決聯名卡',match:/星展.*傳說對決|傳說對決/},
 {id:'kr-carry-up',title:'玉山 Unicard',match:/unicard/}
];
function krCarryMatches(p,c){
 const bagIds=new Set(p.records.filter(r=>r.type==='category'&&r.kind==='bag').map(r=>r.id));
 return p.records.find(r=>r.type==='task'&&bagIds.has(r.category)&&(r.id===c.id||c.match.test(krNorm(r.title))||(r.packParts||[]).some(x=>c.match.test(krNorm(x.title)))));
}
function krEnsureCardPacking(p){
 if(!krActive(p)||p.krCarryCardsAdded===1)return false;
 const cats=p.records.filter(r=>r.type==='category'&&r.kind==='bag');
 if(!cats.length)return false;
 const missing=krCarryCards.filter(c=>!krCarryMatches(p,c));
 let category=cats.find(c=>/隨身用品|隨身物品|證件|信用卡/.test(c.title));
 if(missing.length&&!category){
  let id='kr-carry-category';while(p.records.some(r=>r.id===id))id+='-new';
  category={id,type:'category',kind:'bag',title:'隨身用品'};p.records.push(category);
 }
 for(const c of missing){let id=c.id;while(p.records.some(r=>r.id===id))id+='-new';p.records.push({id,type:'task',category:category.id,title:c.title,done:false,note:'隨身攜帶，勿放托運行李。'});}
 p.krCarryCardsAdded=1;return true;
}
function krCarryCategory(p,c){return krActive(p)&&krCarryCards.some(x=>krCarryMatches(p,x)?.category===c.id)}
function krCardReminder(p){
 let up=krEffectiveRule(p,krRules.find(r=>r.id==='up')).base+3.5;
 return card('<h3>用卡順序提醒</h3><div class="kr-order"><div><span class="kr-pay-chip kr-cardpay">實體／感應</span><b>中信 uniopen 6%</b><small>額度不足 → 星展傳說對決 5% → 玉山 Unicard UP '+up+'%</small></div><div><span class="kr-pay-chip kr-lp">LINE Pay</span><b>指定店家先聯邦賴點 VISA</b><small>GS25 30%｜吃喝 25%｜購物 8%；再比較永豐 DAWAY、中信 LINE Pay JCB 與實體卡的剩餘回饋。</small></div></div><small>整筆金額與剩餘額度可能改變順序；以結帳問答為準。選韓元（KRW）付款，勿選台幣。LINE Pay 共用額度不因換卡重置。</small><details><summary>攜帶／綁定提醒</summary><b>隨身實體卡（4張）</b><ul>'+krCarryCards.map(c=>'<li>'+esc(c.title)+'</li>').join('')+'</ul><b>LINE Pay 綁定</b><ul><li>聯邦賴點 VISA（首選）</li><li>永豐 DAWAY（備援）</li><li>中信 LINE Pay JCB（備援，不必帶實體）</li></ul><small>uniopen 完成會員連結；確認聯邦電子帳單與 LINE Pay 行銷資訊政策；玉山與星展依已確認自扣資格。活動總量仍須確認。</small>'+button('前往行李準備清單','krcarryopen')+'</details>','kr-card kr-order-card')
}
function krGuide(p){if(!krActive(p))return '';let month=krMonth(krDate(p));return krQuestion(p)+krCardReminder(p)+card('<details><summary>卡片條件設定</summary><label class="check"><input type="checkbox" id="kr-up-full" '+(p.rewardEnabled?.includes('up-full-base')?'checked':'')+'>玉山已辦電子帳單及玉山帳戶自動扣繳（UP選4.5%）</label><small>未確認前只估3.5%指定通路加碼；現有UP選199點訂閱費不重複扣。</small></details>','kr-card')+krQuickTable(p)+'<details class="kr-card card"><summary><b>GS25 額度及活動設定</b></summary>'+krGsPanel(p,month,krDate(p))+'</details>'+krOtherPanel(p,month,krDate(p))}
function krFields(p,r={},merchant=''){if(!krActive(p))return'';return '<section class="kr-expense"><label>商店<input name="rewardMerchant" list="kr-expense-options" value="'+esc(r.rewardMerchant||merchant)+'" placeholder="例如 CU" autocomplete="off"></label><datalist id="kr-expense-options">'+krOptions(p).map(s=>'<option value="'+esc(s)+'"></option>').join('')+'</datalist><label>信用卡回饋方案<select name="rewardRule"><option value="">不追蹤／未確認</option>'+krRules.map(x=>'<option value="'+x.id+'" '+(x.id===r.rewardRule?'selected':'')+'>'+esc(krRuleLabel(x))+' · '+esc(x.pay)+'</option>').join('')+'</select></label><label>實際付款工具<select name="rewardPay"><option value="">未確認</option>'+['實體卡','LINE Pay','Apple Pay','Google Pay','Samsung Pay'].map(x=>'<option '+(x===r.rewardPay?'selected':'')+'>'+x+'</option>').join('')+'</select></label><label>實際請款台幣（入帳後選填）<input name="postedTwd" type="number" min="0" step="any" value="'+esc(r.postedTwd||'')+'"></label><div class="kr-live" aria-live="polite"></div></section>'}
function krFits(rule,merchant,pay,date){return !!rule&&date>='2027-01-01'&&date<=rule.end&&(rule.group==='all'||rule.group===krGroup(merchant))&&(rule.pay==='LINE Pay'?pay==='LINE Pay':!!pay&&pay!=='LINE Pay'&&rule.pay.includes(pay))}
function krRefresh(f){if(!f?.querySelector('.kr-live'))return;let p=project(),d=Object.fromEntries(new FormData(f)),date=d.date||today(),value=Number(d.amount||d.actual)||0,rate=Number(d.rate)||Number(p.rate)||0,cur=d.currency||p.currency,amount=Number(d.postedTwd)|| (cur===p.base?value:rate>0?value/rate:0),exclude=f.dataset.form==='purchase'?p.records.find(r=>r.type==='expense'&&r.linked===f.dataset.id)?.id:f.dataset.id,sel=krRules.find(r=>r.id===d.rewardRule),fit=krFits(sel,d.rewardMerchant,d.rewardPay,date);let result=sel?(fit?'<p class="kr-hint">本筆預估回饋 NT$'+fmt(krCalc(krEffectiveRule(p,sel),amount,krUsed(p,sel,date,exclude)).gross)+'（手續費另計）</p>':'<p class="kr-hint">選擇的商店／付款工具不符合此方案，請修改。</p>'):'';f.querySelector('.kr-live').innerHTML=result+'<details open><summary>比較建議付款</summary>'+krAdvice(p,d.rewardMerchant,amount,date,exclude,'any',true)+'</details>'}
function krValidate(d,date){if(!d.rewardRule)return;if(!krFits(krRules.find(r=>r.id===d.rewardRule),d.rewardMerchant,d.rewardPay,date))throw Error('回饋方案與商店或付款工具不符');if(d.rewardPay==='LINE Pay'&&d.method!=='LINE Pay'||d.rewardPay!=='LINE Pay'&&d.method!=='信用卡')throw Error('請將付款方式選為對應的 LINE Pay 或信用卡')}
function krExpenseLabel(p,r){if(!krActive(p)||!r.rewardRule)return'';let rule=krRules.find(x=>x.id===r.rewardRule);if(!rule)return'';return '<small class="kr-hint">'+esc(krRuleLabel(rule))+' · '+esc(r.rewardPay||'')+' · '+esc(r.rewardMerchant||'')+'</small>'}
document.addEventListener('input',e=>{let p=project();if(!krActive(p))return;let t=e.target;if(['kr-shop','kr-amount'].includes(t.id))krRefreshQuestion(p);let f=t.closest('form[data-form]');if(f)krRefresh(f)});
document.addEventListener('change',e=>{let t=e.target,p=project();if(!krActive(p))return;if(t.id==='kr-accept')krRefreshQuestion(p);if(t.id==='kr-up-full'){p.rewardEnabled??=[];p.rewardEnabled=p.rewardEnabled.filter(x=>x!=='up-full-base');if(t.checked)p.rewardEnabled.push('up-full-base');persist();render()}if(t.dataset.krPrior){let month=krMonth(krDate(p));p.rewardPrior??={};p.rewardPrior[month]??={};p.rewardPrior[month][t.dataset.krPrior]=Math.max(0,Number(t.value)||0);persist();render()}if(t.dataset.krEnabled){let key=t.dataset.krEnabled,r=krRules.find(x=>x.id===key);if(r?.optional){p.rewardEnabled??=[];p.rewardEnabled=p.rewardEnabled.filter(x=>x!==key);if(t.checked)p.rewardEnabled.push(key)}else{p.rewardDisabled??=[];p.rewardDisabled=p.rewardDisabled.filter(x=>x!==key);if(!t.checked)p.rewardDisabled.push(key)}persist();render()}let f=t.closest('form[data-form]');if(f)krRefresh(f)});

document.addEventListener('click',e=>{let b=e.target.closest('[data-kr-shop]');if(!b)return;let f=$('#kr-shop');if(f){f.value=b.dataset.krShop;f.dispatchEvent(new Event('input',{bubbles:true}));let d=$('#kr-comparison');if(d){d.open=true;d.scrollIntoView({block:'start',behavior:'auto'})}}});

document.addEventListener('click',e=>{let b=e.target.closest('[data-kr-pick]');if(!b)return;let f=b.closest('form'),rule=krRules.find(r=>r.id===b.dataset.krPick);if(!f||!rule)return;f.elements.rewardRule.value=rule.id;f.elements.rewardPay.value=rule.pay==='LINE Pay'?'LINE Pay':'實體卡';let method=rule.pay==='LINE Pay'?'LINE Pay':'信用卡';let tile=Array.from(f.querySelectorAll('input[name="method"]')).find(x=>x.value===method);if(tile)tile.checked=true;f.elements.rewardPay.dispatchEvent(new Event('change',{bubbles:true}));});

document.addEventListener('click',e=>{
 let quick=e.target.closest('[data-kr-choice]'),book=e.target.closest('[data-kr-book]'),p=project();
 if(!krActive(p))return;
 if(quick){let f=$('#kr-shop');if(f){f.value=quick.dataset.krChoice;krRefreshQuestion(p)}}
 if(book){let merchant=$('#kr-shop')?.value||'',won=Number($('#kr-amount')?.value),rule=krRules.find(r=>r.id===book.dataset.krBook);if(!(won>0)||!merchant)return;
 let pay=rule?.pay==='LINE Pay'?'LINE Pay':rule?'實體卡':'',method=rule?(pay==='LINE Pay'?'LINE Pay':'信用卡'):'現金';
 show('<h2>確認並記帳</h2>'+expenseForm({title:merchant,amount:won,currency:'KRW',rate:p.rate,date:krDate(p),method,rewardRule:rule?.id||'',rewardMerchant:merchant,rewardPay:pay}));refreshExpense(modal.querySelector('form'));
 }
});



// V1.0.37: public shopping guide; never replaces imported private itineraries.
function kr7GuideButton(){return '<button type="button" class="kr-seven-link" data-action="kr7guide">'+uiIcon('expand')+'<span>7-ELEVEN LINE Pay｜給店員看</span></button>'}
function krShow7Guide(){
 show('<h2>7-ELEVEN LINE Pay 付款說明</h2><p class="muted">原圖可離線查看；付款需要網路。請掃描店家實際產生的 QR Code，圖中 QR Code 僅供示意。</p><img class="kr-seven-image" src="'+KR_SEVEN_IMAGE+'" alt="7-ELEVEN LINE Pay 付款操作，中韓文對照；顧客掃描店家 QR Code">');
 modal.classList.add('kr-seven-full');
}
const krSaleSteps=['購物前先領取優惠券','確認店家適用條件與是否可併用','保留明洞購物收據','累計符合 ₩50,000 後，20:00 前返回領獎'];
function krGrandSaleStop(p,d,x){
 if(!krActive(p)||d?.date!=='2027-01-08'||isTravelLeg(x))return '';
 const matches=d.stops.filter(s=>!isTravelLeg(s)&&krBeautyArea(s.title,'明洞'));
 if((matches.find(s=>/鬧區|自由|商圈|逛街|購物/.test(s.title))||matches[0])!==x)return '';
 const checks=Array.isArray(p.krGrandSaleChecks)?p.krGrandSaleChecks:[];
 return '<section class="kr-grand-sale"><div class="stop-tags">'+tag('優惠券','yellow')+tag('購物前先去','pink')+'</div><h3>NOON SQUARE 1F 迎賓中心</h3><small>韓國購物優惠季 · 2026/12/23–2027/02/13</small><p><b>11:00–20:00（韓國時間）</b>｜建議預留 10–15 分鐘</p><p>서울특별시 중구 명동길 14, 눈스퀘어 1층</p><div class="actions">'+link('NAVER 地圖導航','https://map.naver.com/p/search/'+encodeURIComponent('눈스퀘어 서울특별시 중구 명동길 14'))+'</div><div class="kr-sale-checks">'+krSaleSteps.map((s,i)=>'<label class="check"><input type="checkbox" data-kr-sale-check="'+i+'" '+(checks.includes(i)?'checked':'')+'><span>'+esc(s)+'</span></label>').join('')+'</div><small>領券不需先消費；滿額領獎為另一活動，資格、獎品及數量以現場公告為準。</small></section>';
}
document.addEventListener('change',e=>{
 const t=e.target,p=project();if(!krActive(p)||!t.hasAttribute('data-kr-sale-check'))return;
 const i=Number(t.dataset.krSaleCheck);if(!Number.isInteger(i)||i<0||i>=krSaleSteps.length)return;
 const checks=new Set(Array.isArray(p.krGrandSaleChecks)?p.krGrandSaleChecks:[]);if(t.checked)checks.add(i);else checks.delete(i);p.krGrandSaleChecks=[...checks];persist();
});
