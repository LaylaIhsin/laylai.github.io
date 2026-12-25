const key='pawCiv1',names=['鲜鱼','木材','灵感'],ages=['原始营地','田园村落','蒸汽之城','星际猫港'],tabs=['家园','猫群','科技','文明','转生'],ti=[6,3,7,8,9],build=['捕鱼小屋','伐木场','学者小屋','猫咪小窝'],jobs=['渔夫','木匠','学者'],tech=[
['编织渔网','鲜鱼产量翻倍',25,[]],['石斧','木材产量翻倍',35,[]],['篝火传说','灵感产量翻倍',65,[0,1]],
['水车','鲜鱼和木材产量翻倍',360,[0]],['育猫学','繁衍耗时减半，解锁自动繁衍',450,[1]],['造纸术','灵感产量 ×3',800,[3,4]],
['蒸汽引擎','全产量翻倍',5500,[3]],['机械猫爪','点击采集量 ×5',6200,[5]],['天文台','灵感产量 ×3',11000,[6,7]],
['行星温室','鲜鱼和木材产量 ×4',78000,[6]],['量子毛线','灵感产量 ×4',110000,[8]],['星际方舟','开启远航，转生奖励翻倍',280000,[9,10]]]
const costs=[[100,90,0],[1200,1000,0],[13000,12500,0],[150000,150000,150000]]
function fresh(stars=0,loops=0){return {r:[10,14,0],l:[1,1,1,1],idle:0,w:[1,1,1],t:[],a:0,baby:0,time:0,last:Date.now(),stars,loops,auto:false,next:45,ev:-1,history:[],win:false}}
let s=fresh(),page=0,timer,failed=false
try{s=JSON.parse(localStorage.getItem(key))||s}catch{}
const n=x=>x>=1e6?(x/1e6).toFixed(2)+'M':x>=10000?(x/1000).toFixed(1)+'k':Math.floor(x),has=i=>s.t.includes(i),pop=()=>s.idle+s.w.reduce((x,y)=>x+y),cap=()=>2+3*s.l[3],mult=()=>1+s.stars*.25,rate=i=>(.45*s.l[i]+.55*s.w[i]*Math.sqrt(s.l[i]))*[1,.8,.45][i]*mult()*(has(i)?2:1)*(has(6)?2:1)*(i==2?(has(5)?3:1)*(has(8)?3:1)*(has(10)?4:1):(has(3)?2:1)*(has(9)?4:1)),price=i=>Math.floor([12,18,28,38][i]*1.52**(s.l[i]-1)),meal=()=>Math.ceil(15*1.24**(pop()-3)),duration=()=>has(4)?10:20,bonus=()=>s.a<1?0:(s.a*s.a+(s.win?8:0))*(has(11)?2:1)
function save(){try{localStorage.setItem(key,JSON.stringify(s))}catch{if(!failed)note('本地存储不可用，请保持页面打开');failed=true}}
function note(m){clearTimeout(timer);$('toast').textContent=m;$('toast').hidden=false;timer=setTimeout(()=>$('toast').hidden=true,2100)}
function modal(title,html){$('box').innerHTML='<h3>'+title+'<button style="margin-left:auto;font-size:22px" onclick="closeBox()">×</button></h3>'+html;if(!$('box').open)$('box').showModal()}
function closeBox(){$('box').close()}
function btn(title,fn,ok=true,cls=''){return '<button class="btn '+cls+(ok?'':' muted')+'" onclick="'+fn+'">'+title+'</button>'}
function log(m){s.history.unshift('第 '+day()+' 天 · '+m);s.history.length=Math.min(s.history.length,20)}
const day=()=>Math.floor(s.time/60)+1
function advance(dt){
while(dt>0){
 if(s.auto&&has(4)&&!s.baby&&pop()<cap()&&s.r[0]>=meal()){s.r[0]-=meal();s.baby=duration()}
 let h=Math.min(dt,s.baby||Infinity)
 if(!s.baby&&s.auto&&pop()<cap()&&s.r[0]<meal())h=Math.min(h,(meal()-s.r[0])/rate(0)+.001)
 s.r=s.r.map((x,i)=>x+rate(i)*h);dt-=h;s.time+=h
 if(s.baby){s.baby-=h;if(s.baby<=0){s.baby=0;s.w[s.w.indexOf(Math.min(...s.w))]++;log('小猫出生啦！')}}}
 if(s.time>=s.next&&s.ev<0)s.ev=Math.floor(Math.random()*events.length)
}
function tick(){let now=Date.now(),dt=Math.max(0,(now-s.last)/1000),before=s.r.slice(),p=pop();s.last=now;advance(Math.min(28800,dt))
 if(dt>=60){save();modal('欢迎回家！','<p>小猫们工作了 '+Math.floor(Math.min(dt,28800)/60)+' 分钟，最多结算 8 小时。</p>'+before.map((x,i)=>'<p>'+I(i)+names[i]+' '+(s.r[i]>=x?'+':'−')+n(Math.abs(s.r[i]-x))+'</p>').join('')+'新生小猫 '+(pop()-p)+' 只'+btn('去看看','closeBox()'))}
 else if(pop()>p)note('喵！新成员加入了工作')
}
function tap(){let i=page==2?2:Math.floor(Math.random()*2),v=Math.ceil((2+rate(i)*.75)*(has(7)?5:1)*mult()**.5);s.r[i]+=v
let el=document.createElement('span');el.className='pop';el.style.left=(22+Math.random()*44)+'%';el.textContent='+'+n(v)+' '+names[i];$('scene').append(el);setTimeout(()=>el.remove(),900);topBar()}
function upgrade(i){let c=price(i);if(s.r[1]<c)return note('还差 '+Math.ceil(c-s.r[1])+' 木材');s.r[1]-=c;s.l[i]++;note(build[i]+' 升到 '+s.l[i]+' 级');update()}
function breed(){if(s.baby)return note('小猫正在成长');if(pop()>=cap())return note('请先升级猫咪小窝');if(s.r[0]<meal())return note('还缺 '+Math.ceil(meal()-s.r[0])+' 条鲜鱼');s.r[0]-=meal();s.baby=duration();update()}
function move(i,d){if(d<0&&s.w[i]){s.w[i]--;s.idle++}else if(d>0&&s.idle){s.w[i]++;s.idle--}else note(d>0?"先用 − 调出一只小猫":"这里没有小猫");update()}
function research(i){let [name,,c,pre]=tech[i];if(has(i))return;if(i>=3*(s.a+1))return note('需要进入'+ages[Math.floor(i/3)]);if(!pre.every(has))return note('请先研究 '+pre.filter(j=>!has(j)).map(j=>tech[j][0]).join('、'));if(s.r[2]<c)return note('灵感不足，点按收集灵感');s.r[2]-=c;s.t.push(i);log('学会了'+name);note(name+' 研究完成');update()}
function ready(){return s.t.length>=3*(s.a+1)&&costs[s.a].every((c,i)=>s.r[i]>=c)}
function evolve(){if(!ready()||s.win)return note('还没有集齐所需科技和资源');s.r=s.r.map((x,i)=>x-costs[s.a][i]);if(s.a==3)s.win=true;else s.a++;let m=s.win?'星际方舟启航！':'进入'+ages[s.a];log(m);go(0);modal(m,'<p>'+(s.win?'第一颗猫爪星亮了起来。你可以继续经营，或带着星尘开启下一段文明。':['','水车在麦田边转了起来。研究育猫学后，就能自动迎接新成员。','蒸汽列车进站了！研究机械猫爪，让每次采集更有收获。','小猫第一次踩上月球。建造星际方舟，寻找下一颗宜居星球。'][s.a])+'</p>'+btn('继续探索','closeBox()'));save()}
function reset(){if(!bonus())return note('进入田园村落后可转生');modal('确认转生？','<p>本轮资源、科技、人口、建筑和事件将重置。获得 '+bonus()+' 星尘，新文明总产量将为 ×'+(mult()+bonus()*.25)+'。</p>'+btn('确认，开启新文明','rebirth()')+btn('先留在这里','closeBox()',false))}
function rebirth(){s=fresh(s.stars+bonus(),s.loops+1);closeBox();go(0);save()}
const events=[['洄游鱼群','小河里挤满了银色的鱼。',0,2],['雨后的森林','大风吹落了不少树枝。',1,0],['流星之夜','一颗星星划过营地上空。',2,1],['漂流木筏','河岸停着一艘无人认领的小木筏。',1,2],['旅行商猫','橘猫商人送来两份礼物，只能挑一份。',0,1],['神秘猫印','沙地上出现了会发光的脚印。',2,0]]
function eventBox(){if(s.ev<0)return modal('猫咪信箱','<p>下一次奇遇约在 '+Math.ceil(s.next-s.time)+' 秒后出现。</p>'+s.history.map(x=>'<p>'+x+'</p>').join(''));let [title,msg,a,b]=events[s.ev];modal(title,'<p>'+msg+' 选一项收获吧。</p>'+[a,b].map(i=>btn(I(i)+['储备鲜鱼','收集木材','记录灵感'][i]+' +'+n(rate(i)*45),'claim('+i+')')).join(''))}
function claim(i){if(s.ev<0)return;let v=rate(i)*45;s.r[i]+=v;log(events[s.ev][0]+' · '+names[i]+' +'+n(v));s.ev=-1;s.next=s.time+60+Math.random()*80;closeBox();note(names[i]+' +'+n(v));update()}
const bar=x=>'<div class="bar"><b style="width:'+Math.min(100,x*100)+'%"></b></div>',title=(a,b='')=>'<h3>'+a+'<small>'+b+'</small></h3>',card=(i,a,b,c)=>'<div class="card">'+I(i)+'<div class="grow">'+a+'<small>'+b+'</small></div>'+c+'</div>',per=i=>'+'+(rate(i)>999?n(rate(i)):Number(rate(i).toFixed(2)))+'/秒'
function settings(){modal('游戏手册','<p>点按营地收集鲜鱼或木材，切到科技页可收集灵感。建筑会持续生产，分配小猫能提高产量。</p><p>消耗鲜鱼繁衍小猫，升级小窝增加床位。研究本时代全部科技，再到文明页支付物资即可演进。信箱亮红点时有奇遇。</p><p>现实 1 分钟为游戏 1 天。离线收益最多 8 小时。每 5 秒自动保存在当前浏览器，清除网站数据会丢失进度。</p>'+btn('立即存档','save();closeBox();note(failed?"无法保存":"已保存在本机")')+btn('删除存档，重新开始','confirmErase()',true,'danger'))}
function topBar(){$('res').innerHTML=[0,1,2,3].map(i=>'<button onclick="go('+[1,0,2,1][i]+')">'+I(i)+'<div>'+(i==3?pop()+'/'+cap():n(s.r[i]))+'<small>'+(i==3?'猫咪':per(i))+'</small></div></button>').join('')}
function era(){go(3)}
function quest(){if(s.win)go(4);else if(ready()||s.t.length==3*(s.a+1))go(3);else go(2)}
function go(i){page=i;render();$('panel').scrollTop=i==2?($('current')?.offsetTop-$('panel').offsetTop||0):0}
function update(){render();save()}
function patch(node,str){let t=document.createElement('template');t.innerHTML=str
 function sync(a,b){if(a.nodeType===3){if(a.data!==b.data)a.data=b.data;return}
 if(a!==node&&a.outerHTML===b.outerHTML)return
 if(a!==node){for(let attr of [...a.attributes])if(!b.hasAttribute(attr.name))a.removeAttribute(attr.name);for(let k of b.attributes)if(a.getAttribute(k.name)!==k.value)a.setAttribute(k.name,k.value)}
 for(let i=0;i<b.childNodes.length;i++){let x=a.childNodes[i],y=b.childNodes[i];if(!x)a.append(y.cloneNode(true));else if(x.nodeName!=y.nodeName)x.replaceWith(y.cloneNode(true));else sync(x,y)}
 while(a.childNodes.length>b.childNodes.length)a.lastChild.remove()}
 sync(node,t.content)}
function render(){
 $('head').innerHTML=I(3)+'猫爪文明<small>第 '+day()+' 天</small><button aria-label="设置" onclick="settings()">'+I(13)+'</button>'
 topBar();$('scene').style.backgroundImage='url('+s.a+'.webp)';$('age').innerHTML=['Ⅰ','Ⅱ','Ⅲ','Ⅳ'][s.a]+' · '+ages[s.a]+' ›';$('mail').innerHTML=I(5)+(s.ev>=0?'<i></i>':'')
 $('gather').innerHTML=I(page==2?2:4)+(page==2?'收集灵感':'点击采集')
 let cnt=s.t.length-s.a*3,target=ages[s.a+1]||'星际远航'
 $('goal').innerHTML=I(8)+'<div class="grow">'+(s.win?'远航成功 · 开启新文明':ready()?'准备就绪 · '+target:cnt<3?'前往'+target+' · 研究科技':'前往'+target+' · 储备物资')+bar(cnt<3?cnt/3:Math.min(...costs[s.a].map((c,i)=>c?s.r[i]/c:1)))+'</div>'+(cnt<3?cnt+' / 3':s.win?'转生':ready()?'演进':'查看')+' ›'
 $('nav').innerHTML=tabs.map((x,i)=>'<button class="'+(page==i?'on':'')+'" onclick="go('+i+')">'+I(ti[i])+x+(i==3&&ready()&&!s.win||i==2&&tech.some((t,j)=>!has(j)&&j<3*(s.a+1)&&s.r[2]>=t[2]&&t[3].every(has))?'<i></i>':'')+'</button>').join('')
 let h=''
 if(!page)h=title('营地建设','木材升级 · 自动生产')+build.map((x,i)=>card([0,10,11,6][i],x+'<span class="lv">Lv.'+s.l[i]+'</span>',i==3?'容纳 '+cap()+' 只 · 下级 +3':names[i]+' '+per(i)+' · '+s.w[i]+' 只猫',btn('升级<small>'+I(1)+' '+n(price(i))+'</small>','upgrade('+i+')',s.r[1]>=price(i),'buy'))).join('')
 if(page==1)h=title('猫咪家庭',pop()+' / '+cap()+' 只')+card(3,s.baby?'成长中 · '+Math.ceil(s.baby)+' 秒':'迎接小猫',s.baby?bar(1-s.baby/duration()):pop()>=cap()?'小窝已满，请升级':meal()+' 鲜鱼 · '+duration()+' 秒',btn('繁衍','breed()',!s.baby&&pop()<cap()&&s.r[0]>=meal()))+(has(4)?btn('自动繁衍 · '+(s.auto?'已开启':'已关闭'),'s.auto=!s.auto;update()'):'')+title('工作分配','待分配 '+s.idle+' 只')+jobs.map((x,i)=>card(i,x,per(i),btn('−','move('+i+',-1)',s.w[i]>0)+s.w[i]+btn('＋','move('+i+',1)',s.idle>0))).join('')+'<small>先点 − 调出小猫，再点 ＋ 分配。新生小猫会自动加入人数最少的工作。</small>'
 if(page==2)h=tech.map(([x,y,c,pre],i)=>{let lock=i>=3*(s.a+1),req=pre.filter(j=>!has(j));return (i%3?'':'<div '+(i==s.a*3?'id="current"':'')+'>'+title(ages[i/3],lock?'尚未进入':'科技树')+'</div>')+card([0,1,2,10,3,11,12,4,9,10,7,8][i],x,y+(req.length?'<br>先修 '+req.map(j=>tech[j][0]).join('、'):''),has(i)?'✓ 已学':btn('研究<small>'+I(2)+n(c)+'</small>','research('+i+')',!lock&&!req.length&&s.r[2]>=c,'buy'))}).join('')
 if(page==3)h=title(s.win?'方舟已启航':'下一站 · '+target)+(!s.win?card(7,'本时代科技',bar(cnt/3),btn(cnt+' / 3 ›','go(2)'))+costs[s.a].map((c,i)=>c?card(i,names[i],bar(s.r[i]/c),n(s.r[i])+' / '+n(c)):'').join('')+btn(s.a==3?'发射方舟':'消耗物资，演进文明','evolve()',ready()):'')+title('文明历程')+ages.map((x,i)=>card([6,10,12,9][i],x,['采集与定居','农业与繁衍','机械与天文','星际航行'][i],s.a==i?'当前':s.a>i?'✓ 已完成':'未抵达')).join('')
 if(page==4)h=title('星尘转生','已转生 '+s.loops+' 次')+card(9,s.stars+' 星尘','每颗永久增加 25% 自动产量','×'+mult())+card(8,'本轮可获得','转生后总倍率 ×'+(mult()+bonus()*.25),'+'+bonus())+'<p>田园、蒸汽、星际时代分别可获得 1、4、9 星尘。完成远航再加 8 颗，研究星际方舟可使本轮奖励翻倍。</p><p>转生将从原始营地重新开始，只保留星尘和转生次数。</p>'+btn('开启新文明','reset()',bonus()>0)
 patch($('panel'),h)
}
function loop(){if(!document.hidden){tick();render()}}
document.addEventListener('visibilitychange',()=>{if(document.hidden){tick();save()}else loop()})
window.addEventListener('pagehide',save);loop();setInterval(loop,800);setInterval(()=>{if(!document.hidden)save()},5000)
function confirmErase(){
 modal('确定要从头开始吗？','<p>将永久删除这里的《猫爪文明》进度，包括资源、猫咪、建筑、科技、星尘和转生次数。此操作无法撤销。</p><p>只想保留星尘重新开局？请取消后前往「转生」。</p>'+btn('取消，保留进度','closeBox()')+btn('确认删除并重新开始','eraseGame()',true,'danger'))
}
function eraseGame(){
 const next=fresh()
 try{localStorage.setItem(key,JSON.stringify(next))}
 catch{modal('删除失败','<p>无法写入本地存档，已保留当前进度。</p>'+btn('返回','closeBox()'));return}
 s=next;failed=false;closeBox();go(0);note('新文明开始啦！')
}
