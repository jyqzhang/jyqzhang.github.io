/* Resource codes: w wood, s stone, c clay, g glass, p papyrus.
   Card costs/effects transcribed from the publisher's base-game reference. */
(function(root){
const cards=[];
function add(age,id,name,type,cost,effect={},chain=null){cards.push({age,id,name,type,cost,...effect,chain})}
for(const [id,name,r] of [['lumber','伐木场','w'],['quarry','采石场','s'],['claypool','陶土池','c']])add(1,id,name,'brown','',{produce:r});
for(const [id,name,r] of [['logging','林木营地','w'],['stonepit','石坑','s'],['claypit','黏土坑','c']])add(1,id,name,'brown','1',{produce:r});
add(1,'glassworks','玻璃工坊','grey','1',{produce:'g'});add(1,'press','造纸坊','grey','1',{produce:'p'});
add(1,'guard','瞭望塔','red','',{shields:1});add(1,'stable','马厩','red','w',{shields:1});add(1,'garrison','驻军所','red','c',{shields:1});add(1,'palisade','栅栏','red','2',{shields:1});
add(1,'workshop','作坊','green','p',{science:'triangle',points:1});add(1,'apothecary','药铺','green','g',{science:'wheel',points:1});add(1,'scriptorium','抄写室','green','2',{science:'quill'});add(1,'pharmacist','药房','green','2',{science:'mortar'});
for(const [id,name,r] of [['stonereserve','石材仓库','s'],['clayreserve','黏土仓库','c'],['woodreserve','木材仓库','w']])add(1,id,name,'yellow','3',{discount:r});
add(1,'theater','剧院','blue','',{points:3});add(1,'altar','祭坛','blue','',{points:3});add(1,'baths','浴场','blue','s',{points:3});add(1,'tavern','酒馆','yellow','',{coins:4});
for(const [id,name,r] of [['sawmill','锯木厂','ww'],['brickyard','砖厂','cc'],['shelfquarry','采石工场','ss']])add(2,id,name,'brown','2',{produce:r});
add(2,'glassblower','玻璃吹制坊','grey','',{produce:'g'});add(2,'dryingroom','纸草晾房','grey','',{produce:'p'});
add(2,'walls','城墙','red','ss',{shields:2});add(2,'horses','育马场','red','cw',{shields:1},'stable');add(2,'barracks','兵营','red','3',{shields:1},'garrison');add(2,'archery','射箭场','red','swp',{shields:2});add(2,'parade','练兵场','red','ccg',{shields:2});
add(2,'forum','广场','yellow','3c',{choice:'gp'});add(2,'caravan','商队驿站','yellow','2gp',{choice:'wsc'});add(2,'customs','海关','yellow','4',{discount:'gp'});add(2,'brewery','酿酒厂','yellow','',{coins:6});
add(2,'courthouse','法院','blue','wwg',{points:5});add(2,'statue','雕像','blue','cc',{points:4},'theater');add(2,'temple','神庙','blue','wp',{points:4},'altar');add(2,'aqueduct','引水渠','blue','sss',{points:5},'baths');add(2,'rostrum','讲坛','blue','sw',{points:4});
add(2,'library','图书馆','green','swg',{science:'quill',points:2},'scriptorium');add(2,'dispensary','医务室','green','ccs',{science:'mortar',points:2},'pharmacist');add(2,'school','学校','green','wpp',{science:'wheel',points:1});add(2,'laboratory','实验室','green','wgg',{science:'triangle',points:1});
add(3,'arsenal','军械库','red','cccww',{shields:3});add(3,'pretorium','禁卫军营','red','8',{shields:3});add(3,'fortifications','要塞','red','sscp',{shields:2},'palisade');add(3,'siege','攻城工坊','red','wwwg',{shields:2},'archery');add(3,'circus','竞技场','red','ccss',{shields:2},'parade');
add(3,'academy','学院','green','swgg',{science:'sundial',points:3});add(3,'study','研究室','green','wwgp',{science:'sundial',points:3});add(3,'university','大学','green','cgp',{science:'globe',points:2},'school');add(3,'observatory','天文台','green','spp',{science:'globe',points:2},'laboratory');
add(3,'chamber','商会','yellow','pp',{points:3,coinPer:'grey',mult:3});add(3,'port','港口','yellow','wgp',{points:3,coinPer:'brown',mult:2});add(3,'armory','武器库','yellow','ssg',{points:3,coinPer:'red',mult:1});add(3,'lighthouse','灯塔','yellow','ccg',{points:3,coinPer:'yellow',mult:1},'tavern');add(3,'arena','角斗场','yellow','csw',{points:3,coinPer:'wonder',mult:2},'brewery');
add(3,'palace','宫殿','blue','cswgg',{points:7});add(3,'townhall','市政厅','blue','sssww',{points:7});add(3,'obelisk','方尖碑','blue','ssg',{points:5});add(3,'gardens','园林','blue','ccww',{points:6},'statue');add(3,'pantheon','万神殿','blue','cwpp',{points:6},'temple');add(3,'senate','元老院','blue','ccsp',{points:5},'rostrum');
for(const [id,name,cost,guild] of [['merchants','商人公会','cwgp','yellow'],['shipowners','船主公会','csgp','materials'],['builders','建筑师公会','sscwg','wonder'],['magistrates','执政官公会','wwcp','blue'],['scientists','科学家公会','ccww','green'],['moneylenders','钱庄公会','ssww','coins'],['tacticians','战术家公会','sscp','red']])add(3,id,name,'purple',cost,{guild});
const wonders=[
{id:'appian',name:'亚壁古道',en:'THE APPIAN WAY',cost:'ssccp',points:3,coins:3,loss:3,replay:true,art:'road'},
{id:'maximus',name:'大竞技场',en:'CIRCUS MAXIMUS',cost:'sswg',points:3,shields:1,destroy:'grey',art:'arena'},
{id:'colossus',name:'罗德岛巨像',en:'THE COLOSSUS',cost:'cccg',points:3,shields:2,art:'statue'},
{id:'greatlibrary',name:'亚历山大图书馆',en:'THE GREAT LIBRARY',cost:'wwwgp',points:4,library:true,art:'temple'},
{id:'greatlighthouse',name:'亚历山大灯塔',en:'THE GREAT LIGHTHOUSE',cost:'swpp',points:4,choice:'wsc',art:'tower'},
{id:'hanging',name:'空中花园',en:'THE HANGING GARDENS',cost:'wwgp',points:3,coins:6,replay:true,art:'garden'},
{id:'mausoleum',name:'摩索拉斯陵墓',en:'THE MAUSOLEUM',cost:'ccggp',points:2,resurrect:true,art:'temple'},
{id:'piraeus',name:'比雷埃夫斯港',en:'PIRAEUS',cost:'wwcs',points:2,choice:'gp',replay:true,art:'harbor'},
{id:'pyramids',name:'金字塔',en:'THE PYRAMIDS',cost:'sssp',points:9,art:'pyramid'},
{id:'sphinx',name:'狮身人面像',en:'THE SPHINX',cost:'scgg',points:6,replay:true,art:'sphinx'},
{id:'zeus',name:'宙斯神像',en:'THE STATUE OF ZEUS',cost:'wcpp',points:3,shields:1,destroy:'brown',art:'statue'},
{id:'artemis',name:'阿耳忒弥斯神庙',en:'THE TEMPLE OF ARTEMIS',cost:'wsgp',coins:12,replay:true,art:'temple'}];
const progress=[
{id:'agriculture',name:'农业',description:'立即获得 6 金币，终局 4 分。',coins:6,points:4},
{id:'architecture',name:'建筑学',description:'建奇迹时减免任意 2 份资源。'},
{id:'economy',name:'经济学',description:'获得其他玩家支付的资源贸易金币。'},
{id:'law',name:'法律',description:'获得第七种科学符号。',science:'law'},
{id:'masonry',name:'砌筑术',description:'建蓝色建筑时减免任意 2 份资源。'},
{id:'mathematics',name:'数学',description:'每枚进步标记（含本枚）获得 3 分。'},
{id:'philosophy',name:'哲学',description:'终局获得 7 分。',points:7},
{id:'strategy',name:'战略',description:'此后建造红色建筑额外增加 1 盾。'},
{id:'theology',name:'神学',description:'此后建造的所有奇迹均可再行动一次。'},
{id:'urbanism',name:'城市规划',description:'立即获得 6 金币；连锁免费建造额外获得 4 金币。',coins:6}];
root.DuelData={cards,wonders,progress};if(typeof module!=='undefined')module.exports=root.DuelData;
})(typeof globalThis!=='undefined'?globalThis:window);
