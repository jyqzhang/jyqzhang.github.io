'use strict';
const $=q=>document.querySelector(q),E=Duel,D=DuelData,KEY='seven-wonders-duel-v2';
const R={w:'木',s:'石',c:'陶',g:'玻',p:'纸'},RN={w:'木材',s:'石材',c:'黏土',g:'玻璃',p:'纸草'},T={brown:'原料',grey:'制品',blue:'文化',green:'科学',yellow:'商业',red:'军事',purple:'公会'},COL={brown:'#88593b',grey:'#797b78',blue:'#3e7fa1',green:'#337764',yellow:'#b88a30',red:'#9c4840',purple:'#795585'},SCI={triangle:'△ 几何',wheel:'⚙ 齿轮',quill:'✒ 书写',mortar:'⚱ 医药',sundial:'◷ 日晷',globe:'◎ 天文',law:'⚖ 法律'};
let state=null,selected=null,count=2,names=['玩家 1','玩家 2'],saveOK=true,zoom=1,popupKey='';
try{let old=JSON.parse(localStorage.getItem(KEY));if(old?.version===2&&Array.isArray(old.players)&&old.n===2&&old.players.length===2)state=old}catch{}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function persist(){if(window.tableSave?.(state))return;try{if(state)localStorage.setItem(KEY,JSON.stringify(state));else localStorage.removeItem(KEY);saveOK=true}catch{saveOK=false}}
function notify(s){$('#toast').textContent=s;$('#toast').classList.add('show');setTimeout(()=>$('#toast').classList.remove('show'),3500)}
function run(fn){try{fn();persist();render()}catch(err){notify(err.message)}}
function cost(c){let parts=(c.cost||'').match(/\d+|[wscgp]/g)||[];return parts.map(x=>/\d/.test(x)?`<span class="cost-coin">${pict('coin','金币')}<b>${x}</b></span>`:pict(x)).join('')||'<span class="free">免费</span>'}
function benefit(c,short=false){let a=[];if(c.produce)a.push([...c.produce].map(r=>R[r]).join(' '));if(c.choice)a.push([...c.choice].map(r=>R[r]).join('/')+' 任选一');if(c.discount)a.push([...c.discount].map(r=>R[r]).join('/')+' 单价 1');if(c.points)a.push(`✦ ${c.points}`);if(c.shields)a.push(`⚔ ${c.shields}`);if(c.science)a.push(SCI[c.science]);if(c.coins)a.push(`◉ +${c.coins}`);if(c.replay)a.push('↻ 再行动');if(c.loss)a.push(`对手 −${c.loss} 金`);if(c.destroy)a.push('拆除'+T[c.destroy]);if(c.library)a.push('额外进步标记');if(c.resurrect)a.push('免费重建弃牌');if(c.guild)a.push(guildDescription(c));if(c.coinPer)a.push((c.coinPer==='wonder'?'奇迹':T[c.coinPer])+` ×${c.mult} 金`);return a.join(short?' · ':' / ')}
function scene(kind='temple',seed=0){let shape='';let palette=['#d2ab69','#9ab9b2','#b29a82','#9daaa6'][seed%4];switch(kind){case'library':shape='<path d="M48 157V70h224v87" fill="#c9b68e"/><path d="M38 69h244L252 46H68Z" fill="#897355"/><path d="M132 156V88h57v68" fill="#645c48"/><path d="M51 112h75m69 0h75M51 139h75m69 0h75" stroke="#897355" stroke-width="5"/>'+[60,76,92,108,203,219,235,251].map(x=>`<path d="M${x} 84v24m0 12v16" stroke="#b08c53" stroke-width="8"/>`).join('');break;
case'mausoleum':shape='<path d="M65 163h190v-18H65M80 145h160v-20H80M98 125h124V78H98" fill="#d4c2a0"/><path d="M87 78h146l-73-49Z" fill="#b99561"/><path d="M115 80v43m30-43v43m30-43v43m30-43v43" stroke="#817153" stroke-width="10"/><path d="M142 31h36l-7-14h-22Z" fill="#685c47"/>';break;
case'zeus':shape='<path d="M92 158V63h26v71h84V63h26v95Z" fill="#776343"/><path d="M122 150l9-68 30-17 32 17 12 68Z" fill="#d9bc77"/><circle cx="161" cy="49" r="18" fill="#e1c78a"/><path d="M135 89 105 110l-16-9m97-14 27 17 20-25M234 38v118" fill="none" stroke="#e1c78a" stroke-width="10"/><path d="M80 162h163" stroke="#bb9c66" stroke-width="14"/>';break;
case'artemis':shape='<path d="M32 163h256v-13H32M43 81h234v10H43M35 78l125-43 125 43Z" fill="#e2c9a1"/>'+[55,83,111,139,167,195,223,251].map(x=>`<path d="M${x} 92v57" stroke="#e0cdaa" stroke-width="12"/>`).join('')+'<path d="M145 60h30l-15-12Z" fill="#94734b"/>';break;case'pyramid':shape='<path d="M55 150 142 35 236 150" fill="#ceae74"/><path d="m142 35 27 115h67" fill="#8b6f46"/><path d="m170 153 69-78 70 78" fill="#b89e6b"/>';break;case'tower':shape='<path d="M134 160 145 68h40l12 92M149 66V43h33v23M155 41V28h20v13" fill="#d6c3a0" stroke="#8c7d5e" stroke-width="3"/><path d="m141 43 25-22 24 22" fill="#ab8651"/>';break;case'statue':shape='<path d="M130 163v-13h68v13M140 147l14-59-17-22-25-7 5-12 33 9 15 13 17-14 26-39 10 7-25 48-19 17 10 59" fill="#bea069"/><circle cx="166" cy="49" r="12" fill="#d3b378"/>';break;case'road':shape='<path d="M40 170 152 65h25l110 105" fill="#c7b68f"/><path d="M164 70v100M125 110h80M96 136h140M65 160h200" stroke="#8e8269" fill="none" stroke-width="3"/>';break;case'harbor':shape='<path d="M0 142h320v38H0" fill="#537d85"/><path d="m55 133 25 20h110l30-20" fill="#493d2d"/><path d="M133 130V45l60 77h-60M126 62v60H76Z" fill="#d9cba7" stroke="#8c795a"/>';break;case'garden':shape='<path d="M65 161v-38h30V91h30V58h70v33h30v32h30v38" fill="#bfb08c"/><path d="M92 95h136M65 128h190M122 60h78" stroke="#526d47" stroke-width="15"/><path d="M155 135v26m-35-26v26m70-26v26" stroke="#756b50" stroke-width="10"/>';break;case'sphinx':shape='<path d="M65 159v-18h33l37-44 29-9 32 29 50 21 15 21Z" fill="#c3a36d"/><path d="m139 87-8-40 32-23 29 20-8 50" fill="#c9ae7c"/><path d="m149 53 26 2-3 27-20-2Z" fill="#9e8356"/>';break;case'arena':shape='<ellipse cx="160" cy="110" rx="118" ry="55" fill="#b29a75"/><ellipse cx="160" cy="99" rx="86" ry="25" fill="#6a6554"/><path d="M42 105v43q117 66 236 0v-43" fill="#c9b58e"/>'+[65,98,131,164,197,230,261].map(x=>`<path d="M${x} 153v-19q7-15 14 0v19" fill="#726b54"/>`).join('');break;default:shape='<path d="M61 162h205v-12H61M75 78h178v12H75M65 76l99-48 99 48Z" fill="#cbb88d"/>'+[86,122,158,194,230].map(x=>`<path d="M${x} 90v60" stroke="#d6c7a7" stroke-width="14"/><path d="M${x+4} 90v60" stroke="#a3936e" stroke-width="4"/>`).join('')}
return `<svg viewBox="0 0 320 180" aria-hidden="true"><rect width="320" height="180" fill="${palette}"/><circle cx="257" cy="42" r="26" fill="#f7e3a9" opacity=".65"/><path d="M0 125q70-70 155-7t165-19v81H0" fill="#647873" opacity=".35"/><path d="M0 160q150-35 320-3v23H0" fill="#8a805f"/>${shape}<path d="M0 177h320" stroke="#756443" stroke-width="8"/></svg>`}
function header(){return `<header><a class="brand" href="#" onclick="event.preventDefault();window.scrollTo({top:0,behavior:'smooth'})"><span class="seal">VII</span><span><strong>七大奇迹：对决</strong><small>共享牌阵 · 文明对决</small></span></a><div class="nav"><span class="tag">${state?'双人对决':'一张牌桌，两座文明'}</span><button onclick="rules()">玩法与规则</button>${state?'<button onclick="askRestart()">新对局</button>':''}</div></header>`}
function setup(){return `<main class="welcome"><div class="welcome-art">${scene('pyramid')}<div class="welcome-text"><div class="eyebrow">一张牌桌 · 万千文明</div><h1>同一张牌桌，<br>不同的文明野心。</h1><p>从八座奇迹开始。<br>拨开时代的层叠，选择你的下一步。</p></div></div><section class="setup-panel"><span class="eyebrow">入席 · 开启文明</span><h2>让对决开始</h2><p>所有玩家共用这个屏幕，依次行动。</p><div class="name-fields">${Array.from({length:2},(_,i)=>`<label><span>文明 ${i+1}</span><input maxlength="16" value="${esc(names[i])}" oninput="names[${i}]=this.value" aria-label="玩家 ${i+1} 名称"></label>`).join('')}</div><div class="setup-note">随机决定先手。从 12 座奇迹中抽取 8 座，分两批轮选，每人得到 4 座。第一时代先手另行随机。</div><button class="gold wide" onclick="begin()">随机先手 · 开始选奇迹</button></section></main>`}
function begin(){run(()=>{state=E.create(names.slice(0,2).map((n,i)=>n.trim()||`玩家 ${i+1}`));selected=null})}
function playerPanels(){return `<div class="city-mats" style="--players:${state.n}">${state.players.map((p,i)=>`<section id="city-${i}" class="city-mat ${i===state.turn?'active':''}"><div class="mat-heading"><div><span class="player-number">${['一','二','三','四'][i]}</span><h2>${esc(p.name)}</h2>${i===state.turn&&state.phase!=='over'?'<span class="turn-tag">当前行动</span>':''}</div><button class="text-button" onclick="viewCity(${i})">计分与城市详情</button></div><div class="mat-stats"><span>${pict('coin','金币')}<b>${p.coins}</b><small>金币</small></span><span>${pict('points','建筑牌面分数')}<b>${cardPoints(p)}</b><small>当前分</small></span></div>${state.phase==='play'&&i===state.turn&&selected!==null?`<div class="mat-actions">${actionPanel()}</div>`:''}<div class="mat-section-heading"><h3>已建建筑</h3><span>同色叠放 · 点击任意牌查看</span></div>${ownedPiles(p,i)}${p.tokens.length?`<div class="owned-progress">${p.tokens.map(t=>`<button onclick="viewToken('${t.id}')">${progressPict(t)}${t.name}</button>`).join('')}</div>`:''}<div class="mat-section-heading"><h3>你的奇迹</h3><span>全桌已建 ${E.built(state)}／${E.wonderLimit(state)} 座</span></div><div class="personal-wonders">${p.wonders.map(w=>wonderTile(w,i)).join('')||'<p class="hint">轮选后，你的奇迹将摆在这里。</p>'}</div></section>`).join('')}</div>`}
function draft(){let d=state.draft,step=d.step,group=state.n===2?Math.floor(step/4):0,choices=E.draftAvailable(state),sequence=state.n===2?d.order.slice(group*4,group*4+4):d.order;return `<section class="draft-heading"><div><div class="eyebrow">选择你的奇迹</div><h1>先选奇迹，再造文明。</h1><p>${esc(state.players[state.turn].name)}，请选择一座奇迹。${state.n===2?`第 ${group+1} 批 · 共 4 座`:'蛇形轮选 · 共 12 座'}</p></div><span class="counter">${step} / ${d.order.length}<small>已选奇迹</small></span></section><div class="draft-order">${sequence.map((pi,i)=>`<span class="${i===(state.n===2?step%4:step)?'now':''}">${esc(state.players[pi].name)}${i===(state.n===2?step%4:step)?' · 现在':''}</span>`).join('')}</div><div class="wonder-market ${state.n>2?'many':''}">${choices.map((w,i)=>`<button class="wonder-tile" onclick="pick('${w.id}')">${scene(({greatlibrary:'library',mausoleum:'mausoleum',zeus:'zeus',artemis:'artemis'})[w.id]||w.art,i)}<div class="wonder-info"><span class="eyebrow">奇迹卡</span><h2>${w.name}</h2><div class="cost-line">${cost(w)}</div><p>${benefit(w)}</p><span class="choose-label">选择这座奇迹</span></div></button>`).join('')}</div><p class="draft-tip">${state.n===2?'本批选完后，才展示下一批 4 座；第二批由另一位玩家先选。':'每轮反向选择。所有奇迹各一张，不复制；每个人的奇迹数量相同。'}</p>`}
function pick(id){run(()=>E.pickWonder(state,id))}
function military(){let used=state.warUsed||[];let zones=[['首都',1],['10 分',3],['5 分',3],['2 分',2],['中立',1],['2 分',2],['5 分',3],['10 分',3],['首都',1]];return `<section class="war-board"><div class="war-title"><b>${pict('shield','军事')} 军事对决</b><span>军事分随棋子位置变化 · 进入惩罚区仅扣一次金币</span></div><div class="war-players"><span>${esc(state.players[0].name)} <b>军事 ${E.militaryPoints(state,0)} 分</b></span><span>${esc(state.players[1].name)} <b>军事 ${E.militaryPoints(state,1)} 分</b></span></div><div class="war-scroll"><div class="war-rail-wrap"><div class="war-rail" aria-label="军事冲突轨道，位置 ${state.war}">${Array.from({length:19},(_,i)=>`<span class="war-cell ${i===9?'neutral':''} ${Math.abs(i-9)>=6?'danger':''} ${i===state.war+9?'occupied':''}">${i===0||i===18?pict('fort','首都'):''}</span>`).join('')}<span class="war-pawn" style="left:calc(( ${state.war+9} + .5 ) * 100% / 19)" aria-label="红色冲突棋子"><svg viewBox="0 0 30 62" aria-hidden="true"><path d="M14 4h3v48h-3Z" fill="#f0b29b"/><path d="m16 7 13 6-13 10Z" fill="#ef4b3c" stroke="#711e22" stroke-width="2"/><path d="m13 20-8 21 3 10h15l3-10-8-21Z" fill="#c52c31" stroke="#f88469" stroke-width="1.5"/><ellipse cx="15" cy="53" rx="12" ry="5" fill="#7f2227" stroke="#d7624f"/></svg></span></div><div class="war-zones">${zones.map(([text,w])=>`<span style="flex:${w}">${text}</span>`).join('')}</div><div class="war-penalties">${[[3,'1-6',5],[6,'1-3',2],[12,'0-3',2],[15,'0-6',5]].map(([pos,key,n])=>`<span class="war-loss ${used.includes(key)?'spent':''}" style="left:calc(( ${pos} + .5 ) * 100% / 19)" title="${used.includes(key)?'已结算，不再重复扣除':'棋子首次推进至此，对方失去 '+n+' 金币'}">${pict('coin','金币惩罚')}<b>${used.includes(key)?'已扣':'−'+n}</b></span>`).join('')}</div></div></div><div class="war-caption">推进至对手首都立即获胜；2／5／10 分为当前军事分，并非每次经过时累加。</div></section>`}
function boardCard(b){if(b.removed)return '';let free=E.exposed(state,b.slot),back=!b.face,blocked=E.blockers(state,b.slot).length,c=b.card;return `<button class="table-card illustrated ${back?'back':''} ${free?'exposed':'covered'} ${selected===b.slot?'selected':''} ${back&&free?'flippable':''}" style="--x:${b.x};--row:${b.row};--tone:${COL[c.type]};z-index:${b.row+1}" onclick="cardClick(${b.slot})" ondblclick="viewBoardCard(${b.slot})" aria-label="${back?(free?'翻开已露出的背面牌':'被覆盖的背面牌'):esc(c.name)+(free?'，可拿取':'，被 '+blocked+' 张牌覆盖')}" ${back&&!free?'disabled':''}>${back?`<span class="card-back-ornament">${pict('temple','时代卡牌')}</span><b>${['一','二','三'][state.age-1]}</b><span>${free?'点击翻开':'文明未启'}</span>`:cardFace(c,state.turn)}</button>`}
function tabletop(){let max=Math.max(...state.board.map(b=>b.x))+1,rows=Math.max(...state.board.map(b=>b.row))+1,remaining=state.board.filter(b=>!b.removed).length,flips=E.pendingFlips(state).length;return `${progressBoard()}${military()}${state.phase==='effect'?`<button class="resume-effect gold" onclick="openModal(effect())">继续选择技能效果</button>`:state.phase==='ageChoice'?`<button class="resume-effect gold" onclick="openModal(ageChoice())">进入下一时代</button>`:''}${state.phase==='over'?`<div class="end-banner"><strong>${state.reason==='军事霸权'?esc(state.players[state.winner].name)+' 已抵达对方首都，获得军事胜利！':'对局已结束'}</strong><button onclick="showResults()">查看分数结算</button></div>`:''}<div class="table-heading compact"><h1>第${['一','二','三'][state.age-1]}时代 · ${['文明初曦','城邦崛起','帝国荣光'][state.age-1]}</h1><span>${remaining} 张剩余 · ${state.phase==='over'?'对局结束':esc(state.players[state.turn].name)+' 行动'}</span></div><section class="table-area shared-center"><div class="table-instruction ${flips?'attention':''}">${flips?`${flips} 张背面牌已露出，请点击翻开；翻牌不耗回合。`:'金边牌可拿取 · 移走全部覆盖牌后，才能翻开下方卡牌'}</div><div class="board-scroll"><div class="board age-${state.age}" style="--cols:${max};--rows:${rows};--zoom:${zoom}">${state.board.map(boardCard).join('')}</div></div><div class="table-legend"><span>已有相同蓝色标记，即可免费建造对应卡牌；否则支付正常费用。</span><button class="text-button" onclick="showDiscard()">查看弃牌堆 · ${state.discard.length} 张</button></div>${selected!==null&&state.board[selected]?.face&&!state.board[selected]?.removed?`<div class="selection-jump">已选中：${state.board[selected].card.name}<button onclick="document.querySelector('#city-${state.turn}').scrollIntoView({behavior:'smooth',block:'start'})">前往${esc(state.players[state.turn].name)}行动区</button></div>`:''}</section>${playerPanels()}`}
function actionPanel(){let p=state.players[state.turn],b=selected===null?null:state.board[selected],c=b&&!b.removed&&b.face?b.card:null;if(state.phase!=='play')return '<p class="waiting">先完成上方的效果选择，再继续行动。</p>';if(!c)return '<div class="choose-prompt">先在共享牌阵中选一张牌，再选择建造、出售或建造下方的奇迹。</div>';let opts=E.actions(state,selected),q=E.quote(state,state.turn,c);return `<div class="mat-selected"><div><strong>${c.name}</strong><div class="action-icons">${iconBenefits(c)}</div>${c.guild?`<p class="guild-explanation">${guildDescription(c)}</p>`:''}</div><div class="cost-line">费用 ${cost(c)}</div></div>${!opts.sell?`<p class="notice">${!E.exposed(state,selected)?'此牌仍被覆盖，暂时不能拿取。':'请先翻开所有已露出的背面牌。'}</p>`:''}<div class="inline-actions"><button class="gold" onclick="act('build')" ${!opts.build?'disabled':''}>${q.linked?'连锁免费建造':'建造建筑 · '+q.total+' 金'}</button><button onclick="act('sell')" ${!opts.sell?'disabled':''}>出售 · +${2+p.cards.filter(c=>c.type==='yellow').length} 金</button></div>${c.chain?`<div class="chain-explainer">${chainBadges(c,state.turn)}${q.linked?'已拥有对应标记，本牌可免费建造。':'拥有'+(D.cards.find(x=>x.id===c.chain)?.name||'前置建筑')+'的相同标记后，可免费建造。'}</div>`:''}<p class="bury-hint">建造奇迹：在下方奇迹卡上点击“使用选中牌建造”。</p>`}
function cardClick(slot){if(state.phase!=='play')return;let b=state.board[slot];if(!b.face){run(()=>E.flip(state,slot));return}selected=selected===slot?null:slot;render()}
function act(type,id){run(()=>{E.play(state,selected,type,id);selected=null})}
function effect(){let e=state.effects[0],p=state.players[state.turn],title='',options=[];if(['progress','library'].includes(e.type)){title=e.type==='library'?'大图书馆：选择一枚额外进步标记':'科学配对：选择一枚进步标记';options=e.ids.map(id=>{let t=D.progress.find(t=>t.id===id);return {value:id,name:t.name,desc:t.description}})}else if(e.type==='loss'){title='选择失去金币的对手';options=state.players.flatMap((q,i)=>i===state.turn?[]:[{value:String(i),name:q.name,desc:`失去 ${e.amount} 金币（现有 ${q.coins}）`}])}else if(e.type==='destroy'){title='选择要拆除的'+T[e.color]+'建筑';options=state.players.flatMap((q,i)=>i===state.turn?[]:q.cards.filter(c=>c.type===e.color).map(c=>({value:`${i}|${c.uid}`,name:c.name,desc:q.name,card:c})))}else{title='陵墓：免费重建一张弃牌';options=state.discard.filter(c=>!p.cards.some(x=>x.id===c.id)).map(c=>({value:c.uid,name:c.name,desc:benefit(c),card:c}))}return `<section class="choice-panel"><div class="eyebrow">${esc(p.name)} · 效果结算</div><h1>${title}</h1><p>完成此选择后继续对局。</p><div class="effect-options">${options.map(o=>o.card?`<button class="effect-card" style="--tone:${COL[o.card.type]}" onclick="resolve('${o.value}')" aria-label="${esc(o.desc+'的'+o.name)}"><span class="effect-owner">${esc(o.desc)}</span><span class="effect-resource">${iconBenefits(o.card)}</span></button>`:`<button onclick="resolve('${o.value}')"><b>${esc(o.name)}</b><span>${esc(o.desc)}</span></button>`).join('')}</div></section>`}
function resolve(value){closeModal();run(()=>E.chooseEffect(state,value))}
function ageChoice(){return `<section class="choice-panel"><h1>第 ${state.age} 时代结束</h1><p>系统判定：${esc(state.players[state.chooser].name)} 为下一时代先手。</p><p>${state.n===2?(state.war===0?'军事中立，沿用上一时代最后行动者为先手。':'军事落后的一方先行动。'):'军力最低者先行动；并列按行动顺序决定。'}</p><button class="gold" onclick="nextAge(${state.chooser})">进入第 ${state.age+1} 时代</button></section>`}
function nextAge(i){closeModal();run(()=>{E.chooseStarter(state,i);selected=null})}
function results(){let winners=E.winners(state),labels={buildings:'建筑',wonders:'奇迹',guilds:'公会',progress:'进步',military:'军事',coins:'金币',science:'科学扩展'};return `<section class="choice-panel results"><div class="eyebrow">文明永续 · 胜负揭晓</div><h1>${winners.map(i=>esc(state.players[i].name)).join('、')} ${winners.length>1?'并列获胜':'赢得胜利'}</h1><p>${state.reason==='文明计分'?'三个时代落幕，以文明总分决定胜负；同分比较蓝色建筑。':state.reason+' · 对局立即结束'}</p><div class="score-scroll"><table class="score-table"><thead><tr><th>文明</th>${Object.entries(labels).filter(([k])=>state.n>2||k!=='science').map(([,v])=>`<th>${v}</th>`).join('')}<th>总分</th></tr></thead><tbody>${state.players.map((p,i)=>{let s=E.score(state,i);return `<tr><th>${winners.includes(i)?'♛ ':''}${esc(p.name)}</th>${Object.entries(s).filter(([k])=>state.n>2||k!=='science').map(([,v])=>`<td>${v}</td>`).join('')}<td><b>${E.total(state,i)}</b></td></tr>`}).join('')}</tbody></table></div><button class="gold" onclick="askRestart()">再开一局</button></section>`}
function render(){let html=header();if(!state)html+=setup();else html+=`<main class="game-shell">${state.phase==='draft'?draft()+playerPanels():tabletop()}<div class="game-log"><span>文明纪事</span>${state.log.slice(0,3).map(x=>`<p>${esc(x)}</p>`).join('')}</div><footer><span>七大奇迹：对决</span><span>${saveOK?'对局已自动保存':'浏览器禁止存储，本局无法自动保存'}</span></footer></main>`;$('#app').innerHTML=html;syncPopup()}
function openModal(content){let m=$('#modal');m.innerHTML=`<button class="close-modal" aria-label="关闭" onclick="closeModal()">×</button>${content}`;if(!m.open)m.showModal()}
function closeModal(){$('#modal').close()}
function viewWonder(pi,id){let w=state.players[pi].wonders.find(w=>w.id===id);openModal(`<div class="modal-art">${scene(({greatlibrary:'library',mausoleum:'mausoleum',zeus:'zeus',artemis:'artemis'})[w.id]||w.art,pi)}</div><h2>${w.name}</h2><p>${w.built?'已建造':'尚未建造'} · ${esc(state.players[pi].name)}</p><div class="cost-line">${cost(w)}</div><p>${benefit(w)}</p><p>建造时使用一张可拿取的时代牌作为地基，只支付奇迹费用，不获得那张时代牌的效果。</p>`)}
function viewToken(id){let t=D.progress.find(t=>t.id===id);openModal(`<h2>✺ ${t.name}</h2><p>${t.description}</p>`)}
function viewCity(pi){let p=state.players[pi];openModal(`<h2>${esc(p.name)}的城市</h2><p>◉ ${p.coins} 金币 · ✦ ${cardPoints(p)} 建筑牌面分数</p><h3>科学符号</h3><p>${[...E.scienceSet(p)].map(x=>SCI[x]).join(' · ')||'暂无'}</p><h3>进步标记</h3><p>${p.tokens.map(t=>t.name+'：'+t.description).join('<br>')||'暂无'}</p>${Object.entries(T).map(([type,title])=>`<h3>${title}</h3><div class="city-list">${p.cards.filter(c=>c.type===type).map(c=>`<div style="border-color:${COL[type]}"><b>${c.name}</b><span>${benefit(c)}</span></div>`).join('')||'<span class="hint">暂无建筑</span>'}</div>`).join('')}`)}
function showDiscard(){openModal(`<h2>弃牌堆 · ${state.discard.length} 张</h2><div class="city-list">${state.discard.map(c=>`<div style="border-color:${COL[c.type]}"><b>${c.name}</b><span>${benefit(c)}</span></div>`).join('')||'<p>暂无弃牌。</p>'}</div>`)}
function askRestart(){openModal('<h2>开启新的文明？</h2><p>这会替换当前自动保存的对局。</p><button class="gold" onclick="resetGame()">确认新对局</button> <button onclick="closeModal()">继续当前对局</button>')}
function resetGame(){closeModal();popupKey='';state=null;selected=null;persist();render()}
function rules(){openModal(`<h2>共享牌阵 · 对决玩法</h2><p>同一台设备、同一张桌面，按回合行动。双人玩法以《七大奇迹：对决》基础版为依据，包含本作的先手及翻牌调整。卡面为重绘示意。</p><h3>开局与奇迹轮选</h3><p>每人 7 金币，无起始资源。随机先手甲。从 12 座奇迹抽出 8 座，先展示 4 座，按 甲—乙—乙—甲 逐张选择；再展示另外 4 座，按 乙—甲—甲—乙 选择。每人获得 4 座，第一时代先手另行独立随机。</p><h3>牌阵与翻牌</h3><p>两人每时代 20 张。时代一每层 2/3/4/5/6 张；时代二反向；时代三为 2/3/4/2/4/3/2 张，中间两张分开。自上而下正反交错，下层牌覆盖上层牌。只有完全未被覆盖的牌能拿取。按你的要求，露出的背面牌需点击翻开；翻牌不耗回合，且必须全部翻开后才能继续拿牌。</p><h3>每回合三选一</h3><p>建造建筑、出售获得 2 + 自己黄牌数量的金币、或用该牌埋入一座奇迹。资源永久保留；缺少资源向银行购买。两人单价为 2 + 对手棕/灰牌产量，贸易优惠可降为 1。连锁条件满足则免费建造。再行动效果在揭示新露出牌后生效。</p><h3>获胜与换时代</h3><p>两人军事轨道推进到对手首都（9 格）立即获胜；收集 6 种科学符号立即获胜。相同科学符号配对领取进步标记。全桌最多建造 7 座奇迹。没有霸权胜利则在第三时代结束计分，同分比较蓝牌分数。下一时代系统指定军事落后者先手；中立时由上一时代最后行动者先手。</p><h3>奇迹摧毁建筑</h3><p>建成宙斯神像后，选择对手一张棕色原料建筑摧毁；建成大竞技场后，选择对手一张灰色制品建筑摧毁。被摧毁的牌进入弃牌堆，其资源产出立即失效。没有对应颜色建筑时跳过该效果。</p><p>奇迹的费用采用本作数据表配置；当前实现不含万神殿、议事厅等扩展包。</p><p><a href="https://cdn.svc.asmodee.net/production-rprod/storage/downloads/games/7wonders-duel/en/7du-rules-us-15990558193s5I6.pdf" target="_blank" rel="noreferrer">查看出版社基础版规则</a></p>`)}
function progressPict(t){let key=tokenIcon(t.id);return pict(key,t.name,'progress-glyph')}
function tokenIcon(id){return {agriculture:'sprout',architecture:'column',economy:'economyMark',law:'law',masonry:'blocks',mathematics:'triangle',philosophy:'book',strategy:'strategyMark',theology:'temple',urbanism:'fort'}[id]||'points'}
function progressBoard(){return `<section class="science-shelf"><div class="science-label"><h2>科技进步</h2><small>相同科学符号配对后领取</small></div><div class="science-coins">${state.tokens.map(t=>`<button class="science-token" onclick="viewToken('${t.id}')" title="${t.description}"><span>${progressPict(t)}</span><b>${t.name}</b></button>`).join('')||'<p>进步标记已全部领取</p>'}</div></section>`}
function cardFace(c,pi=null){let material=['brown','grey'].includes(c.type);return `<span class="face-header">${iconBenefits(c)}${chainBadges(c,pi)}</span><span class="face-cost">${cost(c)}</span><span class="face-art ${material?'resource-art':'plain-art'}">${material?`<span class="material-art">${[...(c.produce||'')].map(r=>pict(r)).join('')}</span>`:''}</span><span class="face-name">${c.name}</span>`}
function ownedPiles(p,pi){let groups=Object.entries(T).filter(([type])=>p.cards.some(c=>c.type===type));if(!groups.length)return '<div class="empty-city">尚未建造建筑。拿到的牌会按颜色分堆，保留每张牌的资源与连锁图案。</div>';return `<div class="pile-groups">${groups.map(([type,label])=>{let cards=p.cards.map((c,index)=>({c,index})).filter(x=>x.c.type===type).reverse();return `<section class="color-pile"><div class="pile-label" style="--tone:${COL[type]}"><i></i>${label}<small>${cards.length} 张</small></div><div class="pile-scroll"><div class="owned-stack" style="--count:${cards.length}">${cards.map(({c,index},j)=>`<button class="owned-card" style="--offset:${j};--tone:${COL[c.type]};z-index:${j+1}" onclick="viewOwned(${pi},${index})" ondblclick="viewOwned(${pi},${index})" aria-label="${esc(p.name)}的${c.name}" title="${c.name} · ${benefit(c)}"><span class="owned-main">${cardFace(c,null)}</span></button>`).join('')}</div></div></section>`}).join('')}</div>`}
function wonderTile(w,pi){let active=pi===state.turn&&state.phase==='play',b=selected===null?null:state.board[selected],opts=b?E.actions(state,selected):null,build=opts?.wonders.find(a=>a.id===w.id),expired=!w.built&&E.built(state)>=E.wonderLimit(state);return `<article class="personal-wonder ${w.built?'built':''} ${expired?'expired':''}"><button class="wonder-picture" onclick="viewWonder(${pi},'${w.id}')" aria-label="${w.name}，${w.built?'已建造':expired?'名额已满':'尚未建造'}">${scene(({greatlibrary:'library',mausoleum:'mausoleum',zeus:'zeus',artemis:'artemis'})[w.id]||w.art,pi)}<strong>${w.name}</strong><span class="wonder-state">${w.built?'已建造':expired?'名额已满':'未建造'}</span></button><div class="wonder-symbols">${iconBenefits(w)}</div><div class="wonder-cost">${cost(w)}</div>${active&&!w.built&&b?`<button class="construct-wonder" onclick="act('wonder','${w.id}')" ${!build?.enabled?'disabled':''}>使用选中牌建造 · ${E.quote(state,pi,w,true).total} 金</button>`:''}${w.built?'<span class="buried-card">时代牌已埋入地基</span>':''}</article>`}
function viewOwned(pi,index){let c=state.players[pi].cards[index];openModal(`<h2>${esc(state.players[pi].name)} · ${c.name}</h2><div class="inspect-card" style="--tone:${COL[c.type]}">${cardFace(c,null)}</div><p>${benefit(c)}</p><div class="cost-line">原始费用 ${cost(c)}</div>${c.chain?`<p>免费建造条件：拥有${D.cards.find(x=>x.id===c.chain)?.name||'对应前置建筑'}上的${chainSymbol(c)?.[1]||'连锁'}标记。</p>`:''}${CHAINS[c.id]?`<p>提供${chainSymbol(c)[1]}标记，可免费建造：${D.cards.filter(x=>x.chain===c.id).map(x=>x.name).join('、')}。</p>`:''}`)}

function showResults(){openModal(results())}
function acknowledgeReplay(){state.replayNotice=false;closeModal();persist()}
function syncPopup(){if(!state||state.phase==='draft')return;let key=state.phase+':'+state.age+':'+state.turns+':'+JSON.stringify(state.effects)+':'+!!state.replayNotice;if(key===popupKey)return;popupKey=key;if(state.phase==='effect')openModal(effect());else if(state.phase==='ageChoice')openModal(ageChoice());else if(state.replayNotice&&state.phase==='play')openModal(`<h2>${esc(state.players[state.turn].name)}，再行动一次</h2><p>你获得了额外回合，下一步仍由你行动。</p><button class="gold" onclick="acknowledgeReplay()">继续行动</button>`);else if(state.phase==='over'&&state.reason!=='军事霸权')showResults();else if(state.phase==='over'&&state.reason==='军事霸权'){closeModal();if(typeof window!=='undefined')window.scrollTo({top:0,behavior:'smooth'})}}
function viewSelected(){let c=state.board[selected]?.card;if(c)openModal(`<h2>${c.name}</h2><div class="inspect-card" style="--tone:${COL[c.type]}">${cardFace(c,state.turn)}</div><p>${benefit(c)}</p>`)}

function cardPoints(p){return p.cards.reduce((sum,c)=>sum+(c.points||0),0)}
function viewBoardCard(slot){let b=state.board[slot];if(!b||!b.face||b.removed)return;openModal(`<h2>${b.card.name}</h2><div class="inspect-card" style="--tone:${COL[b.card.type]}">${cardFace(b.card,state.turn)}</div><p>${benefit(b.card)}</p>`)}

render();
// BEGIN ONLINE
// Private, host-sequenced table. Only the host writes to the normal save slot.
function onlineTable(read, apply, save, turn, size) {
  const root=document.createElement('div');
  document.body.append(root);
  const ui=root.attachShadow({mode:'open'});
  ui.innerHTML=`<style>
  :host{position:fixed;right:12px;bottom:max(12px,env(safe-area-inset-bottom));z-index:2147483647;font:14px/1.5 system-ui;color:white;text-align:left}
  button,input{font:inherit;border:0;border-radius:12px;padding:9px 14px;cursor:pointer;background:#f6d592;color:#192d31;font-weight:650}
  #tab,section{box-shadow:0 3px 18px #0004;background:#163e41;color:white;border:1px solid #ffffff40}
  section{padding:18px;border-radius:18px;width:min(300px,80vw);margin-bottom:6px;max-height:60vh;overflow:auto}
  #tab{float:right;border-radius:30px}p{margin:8px 0 14px;color:#dceae6}input{box-sizing:border-box;width:100%;background:white;margin-bottom:10px}
  </style><section hidden><b>好友联机</b><p></p><input readonly hidden aria-label="邀请链接"><button id="local">同屏玩</button> <button id="action"></button></section><button id="tab">同屏 · 联机</button>`;
  const q=s=>ui.querySelector(s), panel=q('section'), tab=q('#tab'), action=q('#action'), link=q('input');
  const invite=location.hash.match(/^#join=([a-f0-9]{32})$/)?.[1];
  const id=()=>crypto.randomUUID().replaceAll('-','');
  let peer, room, host=false, seat=-1, rev=0, snapshot, pending=false, writing=false, waiting=false, failed=false;
  const seats=new Map();
  const done=s=>s?.over||['ended','over'].includes(s?.phase);
  const allowed=()=>!peer||(!failed&&!pending&&snapshot&&(done(snapshot)||turn(snapshot)===seat));
  function paint(){
    const n=1+[...seats.values()].filter(c=>c.open).length;
    tab.textContent=failed?'连接中断':!peer?(waiting?'联机 · 等待开局':'同屏 · 联机'):seat<0?'正在连接…':
      (host?'房主 '+n+'/'+size(snapshot):'玩家 '+(seat+1))+' · '+(done(snapshot)?'已结束':pending?'同步中':allowed()?'轮到你':'等待玩家 '+(turn(snapshot)+1));
    link.hidden=!(host&&room&&!failed);
    q('p').textContent=failed?'请重新打开邀请链接，或退出后重新建房。':!peer?
      (waiting?'请设置人数并开始游戏，随后会显示邀请链接。':'默认同屏轮流玩。联机时房主为玩家 1，好友按加入顺序入座。仅邀请信任的好友，房主需保持页面打开。') :
      seat<0?'正在连接好友…':host?'已连接 '+n+' / '+size(snapshot)+' 人。把链接发给好友。退出将关闭房间。':'你是玩家 '+(seat+1)+'。进度由房主保存。';
    action.textContent=failed?'退出联机':!peer?(waiting?'取消联机':'创建联机房间'):link.hidden?'退出联机':'复制邀请链接';
    if(!link.hidden) link.value=location.href.split('#')[0]+'#join='+room;
    q('#local').hidden=!!peer||waiting;
    q('#leave').hidden=link.hidden;
  }
  const leave=document.createElement('button');
  leave.id='leave';leave.textContent='关闭房间';leave.style.marginLeft='8px';panel.append(leave);
  function exitRoom(){peer?.destroy?.();history.replaceState(null,'',location.href.split('#')[0]);location.reload()}
  leave.onclick=()=>{if(confirm('关闭房间并退出联机？'))exitRoom()};
  q('#local').onclick=()=>panel.hidden=true;
  tab.onclick=()=>{panel.hidden=!panel.hidden;paint()};
  link.onclick=()=>link.select();
  action.onclick=async()=>{
    if(failed||peer&&link.hidden)return exitRoom();
    if(peer){try{await navigator.clipboard.writeText(link.value);action.textContent='已复制'}catch{link.select()}return}
    if(waiting){waiting=false;panel.hidden=true;paint();return}
    if(!read()){waiting=true;panel.hidden=true;paint();return}
    start();
  };
  function fail(reason){
    failed=true;panel.hidden=false;paint();q('p').textContent=reason+' 请检查网络或重新加入。';
  }
  function send(c,i){c.send({rev,seat:i,state:snapshot})}
  function publish(s){
    snapshot=structuredClone(s);rev++;
    for(const [i,c] of seats)if(c.open)send(c,i);
    paint();
  }
  function valid(s){
    // State fields are data only. Never interpolate remote markup into game views.
    const safe=x=>typeof x==='string'?!/[<>"'\x60\\]/.test(x):
      !x||typeof x!=='object'||Object.keys(x).every(k=>!['__proto__','constructor','prototype'].includes(k)&&safe(k)&&safe(x[k]));
    return s&&safe(s)&&Number.isInteger(size(s))&&size(s)>=2&&size(s)<=6&&
      (done(s)||Number.isInteger(turn(s))&&turn(s)>=0&&turn(s)<size(s));
  }
  function receive(s){
    document.querySelectorAll('dialog[open]').forEach(d=>d.close());
    writing=true;
    try{apply(structuredClone(s));if(host)save()}finally{writing=false}
  }
  function accept(c){
    c.on('open',()=>{
      let i=1;while(seats.has(i))i++;
      if(i>=size(snapshot)){c.send({full:true});return}
      seats.set(i,c);send(c,i);paint();
      const drop=()=>{if(seats.get(i)===c)seats.delete(i);paint()};
      c.on('close',drop);c.on('error',drop);
      c.on('data',m=>{
        if(seats.get(i)!==c)return;
        if(m.rev!==rev||turn(snapshot)!==i||done(snapshot))return send(c,i);
        try{
          if(!valid(m.state)||size(m.state)!==size(snapshot))throw Error();
          receive(m.state);publish(m.state);
        }catch{receive(snapshot);c.close()}
      });
    });
  }
  let connection;
  function start(){
    host=!invite;waiting=false;
    if(location.protocol==='file:'){panel.hidden=false;q('p').textContent='联机请打开作品集网站中的游戏。';return}
    if(host){
      if(!valid(read())){panel.hidden=false;q('p').textContent='请使用不含引号、尖括号或反斜杠的玩家名。';return}
      snapshot=structuredClone(read());
    }
    peer={};paint();
    const script=document.createElement('script');
    script.src='https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js';
    script.integrity='sha384-x0YgkOr/3UOZP2CRDxGW9e0Q+2Qjyr3uJrm4xU32Y7ZCNAo7Cc7bjhrZMi/dwczu';
    script.crossOrigin='anonymous';
    script.onerror=()=>fail('联机组件加载失败。');
    script.onload=()=>{
      const key=host?id():invite;
      peer=new Peer(host?'board-'+key:undefined);
      peer.on('error',e=>{if(!host||!room)fail('无法连接房间。')});
      peer.on('disconnected',()=>{if(!peer.destroyed)peer.reconnect()});
      peer.on('connection',c=>host?accept(c):c.close());
      peer.on('open',()=>{
        if(seat>=0||failed)return;
        if(host){seat=0;room=key;panel.hidden=false;paint();return}
        connection=peer.connect('board-'+key,{reliable:true});
        connection.on('close',()=>fail('已与房主断开。'));
        connection.on('error',()=>fail('连接失败。'));
        connection.on('data',m=>{
          if(m.full)return fail('房间已满。');
          try{
            if(!valid(m.state))throw Error();
            const first=seat<0,ack=pending&&m.rev===rev+1;
            seat=m.seat;rev=m.rev;snapshot=m.state;pending=false;
            if(!ack)receive(snapshot);if(first)panel.hidden=true;paint();
          }catch{fail('无法同步棋局。')}
        });
      });
    };
    document.head.append(script);
    setTimeout(()=>{if(seat<0&&!failed)fail('连接超时。')},25000);
  }
  window.tableSave=s=>{
    if(writing||!peer)return false;
    if(!s||!allowed()||done(snapshot))return true;
    if(host){publish(s);return false}
    pending=true;connection.send({rev,state:structuredClone(s)});paint();return true;
  };
  for(const type of ['click','keydown','pointerdown','touchstart','submit','input','change']){
    window.addEventListener(type,e=>{
      if(!peer||e.composedPath().includes(root))return;
      if(e.target.closest?.('#rulesDialog,.close-modal,#rules-done'))return;
      if(e.target.closest?.('#new,#again,#home,#newBtn,#importBtn,#playAgain,[onclick*="askRestart"],[onclick*="resetGame"],[data-action="setup"]')){
        if(type==='click'){panel.hidden=false;paint();q('p').textContent='请先退出联机，再开始新对局或读取存档。'}
      }else if(allowed())return;
      {
        e.stopImmediatePropagation();
        if(type!=='touchstart'&&type!=='pointerdown')e.preventDefault();
      }
    },true);
  }
  function mount(){
    const parent=[...document.querySelectorAll('dialog[open]')].pop()||document.body;
    if(root.parentNode!==parent)parent.append(root);
    if(waiting&&read())start();
  }
  new MutationObserver(mount).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['open','hidden']});
  mount();paint();if(invite)start();
}

onlineTable(()=>state,s=>{state=s;selected=null;popupKey='';render()},persist,s=>s.phase==='ageChoice'?s.chooser:s.turn,s=>s.players.length);
