const $=id=>document.getElementById(id),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const groups=['기본기','특수기','필살기','슈퍼 아츠','잡기','공통기'],labels=['발생','지속','회복','히트 시','가드 시'],dict=Object.fromEntries(fighters.map(x=>[x.id,x]))
const prefKey='sf6.library.v1',mobile=matchMedia('(max-width:760px)').matches
let config={light:false,photos:true,dense:false,startFilter:false,start:'juri',remember:true}
try{Object.assign(config,JSON.parse(localStorage.getItem(prefKey)))}catch{}
delete config.expand
let current=config.start,selected=config.startFilter?0:-1,results=[],limit=80
const url=x=>'https://www.streetfighter.com/6/ko-kr/character/'+x.slug+'/'
const normalize=s=>s.toLowerCase().replace(/\s/g,'')
function numbers(v,i){
 if(!v||/total|until|^D$/.test(v))return []
 v=v.replace(/\[\*\d+\]/g,'').replace(' frame(s) after landing','').trim()
 if(i===1){
 let set=new Set()
 for(const m of v.matchAll(/(\d+)(?:-+(\d+))?/g)){
 let a=+m[1],b=+(m[2]||m[1]);if(b<a||b>1000)return []
 for(let t=a;t<=b;t++)set.add(t)
 }
 return set.size?[set.size]:[]
 }
 if(v.includes('+'))return [v.split('+').reduce((a,b)=>a+Number(b.replace(/\*/g,'')),0)].filter(Number.isFinite)
 return (v.match(/-?\d+/g)||[]).map(Number).sort((a,b)=>a-b)
}
// Within a strength tier, keep Capcom's original move order.
const groupRank=[0,3,1,2,4,5]
function strength(g,name){
 if(g===0)return /Light /.test(name)?0:/Medium /.test(name)?1:2
 const raw=name.replace(/\[[^\]]*\]|\([^)]*\)/g,'').trim()
 if(g===2)return ({L:0,M:1,H:2,OD:3})[raw.split(' ')[0]]??4
 if(g===3)return ({SA1:0,SA2:1,SA3:2,CA:3})[raw.split(' ')[0]]??4
 return 0
}
const variants={
 'cviper':[ ['503','[Thunder Dash]Feint'] ],
 'cammy':[ ['504','Cannon Strike','(앞으로 점프하는 동안)'],['504','OD Cannon Strike','(앞으로 점프하는 동안)'] ],
 'elena':[ ['507','OD Lynx Whirl'] ],
 'guile':[ ['505','OD Sonic Cross2'],['506','Sonic Break(Single shot)'] ],
 'lily':[ ['506','OD Condor Dive'],['506','[Windclad]OD Condor Dive'] ]
}
for(const r of rows){
 const v=variants[r[0]]?.find(([,name,cond])=>name===r[2]&&(!cond||cond===r[19]))
 if(v)r[4]=r[0]+v[0]
}
const bonus=[['chunli407','춘리 · 벽 점프'],['rashid412','라시드 · 벽 점프'],['marisa401','마리사 · 마리사 스타일'],['lily505','릴리 · 콘도르 다이브 추가타']]
function player(code){
 return '<div class="clip" data-code="'+code+'"><img alt="공식 대표 장면" src="'+pics[code]+'"><button class="btn" type="button">▶ 공식 시연 반복 재생</button><span role="status"></span></div>'
}
function stopClip(clip){
 const v=clip.querySelector('video')
 if(v){v.pause();v.removeAttribute('src');v.load();v.remove()}
 clip.querySelector('span').textContent='';clip.querySelector('img').hidden=false
 clip.querySelector('button').hidden=false
}
document.addEventListener('click',e=>{
 const button=e.target.closest('.clip button')
 if(!button)return
 const clip=button.closest('.clip'),code=clip.dataset.code
 document.querySelectorAll('.clip:has(video)').forEach(stopClip)
 const video=document.createElement('video'),status=clip.querySelector('span')
 video.controls=video.muted=video.loop=video.playsInline=true
 video.setAttribute('aria-label','공식 기술 시연');video.poster=pics[code]
 clip.prepend(video)
 button.hidden=clip.querySelector('img').hidden=true
 status.textContent='공식 영상 불러오는 중…'
 video.onplaying=()=>status.textContent=''
 video.src='https://www.streetfighter.com/6/assets/images/character/'+code.slice(0,-3)+'/skill/movie/'+code.slice(-3)+'.mp4'
 video.play().catch(()=>{
  if(!video.isConnected)return
  stopClip(clip)
  status.textContent='영상을 불러오지 못했습니다. 인터넷 연결과 공식 기술 목록을 확인해 주세요.'
 })
})
document.addEventListener('toggle',e=>{
 if(e.target.matches('details:not([open])'))e.target.querySelectorAll('.clip').forEach(stopClip)
},true)
function bonusMoves(){
 const extra=bonus.filter(([code])=>current==='system'||current===code.slice(0,-3))
 $('bonus').hidden=!config.photos||!extra.length||!!$('q').value||+$('kind').value!==0||fields.some(el=>el.value)||$('down').getAttribute('aria-pressed')==='true'
 $('bonus').innerHTML='<summary>별도 프레임 행이 없는 공식 시연 · '+extra.length+'개</summary>'+extra.map(([code,title])=>'<div class="extra"><b>'+title+'</b>'+player(code)+'</div>').join('')
}


const data=rows.map((r,index)=>{
 const [id,g,name,command,pic]=r,x=dict[id],nums=r.slice(5,10).map(numbers)
 const title=r[20]
 const code=name.match(/(Standing|Crouching|Jumping) (Light|Medium|Heavy) (Punch|Kick)/)
 const key=code?({Standing:5,Crouching:2,Jumping:'j.'}[code[1]]+code[2][0]+code[3][0]):command
 const numcmd=command.replace(/[↙↓↘←→↖↑↗]/g,c=>'12346789'['↙↓↘←→↖↑↗'.indexOf(c)]).replace(/\+/g,'')
 return {r,id,g,x,name,title,key,command,pic,nums,index,rank:strength(g,name),search:normalize([x.name,x.alpha,name,title,title.replace('오버드라이브','OD').replace('슈퍼 아츠 ','SA').replace('크리티컬 아츠','CA'),key,command,numcmd,groups[g],title.replace('앉아','앉은'),title.replace('앉아','앉').replace('서서','서'),title.replace('앉아','앉').replace('서서','서').replace('손','펀').replace('발','킥'),title.replace('손','펀치').replace('발','킥')].join('|'))}
}).sort((a,b)=>groupRank[a.g]-groupRank[b.g]||a.rank-b.rank||a.index-b.index)
$('art').innerHTML=['chunli','juri','ryu'].map(id=>'<img alt="" src="'+dict[id].pic+'">').join('')
$('roster').innerHTML=fighters.map(x=>'<button class="fighter" id="'+x.id+'" title="'+x.name+'"><img alt="" src="'+x.pic+'"><span>'+({honda:'혼다',cviper:'바이퍼'}[x.id]||x.name)+'</span></button>').join('')
const options=a=>a.map((s,i)=>'<option value="'+i+'">'+s+'</option>').join('')
$('start').innerHTML='<option value="system">전체 캐릭터</option>'+fighters.map(x=>'<option value="'+x.id+'">'+x.name+'</option>').join('')
$('kind').innerHTML=options(['전체 기술',...groups])
const moveTabs=[[-1,'기술 전체'],[0,'기본기'],[2,'필살기'],[5,'공통기'],[3,'슈퍼아츠']].map(([group,label])=>{
 const button=document.createElement('button')
 button.textContent=label
 button.value=group+1
 button.setAttribute('aria-controls','list')
 button.onclick=()=>{$('kind').value=button.value;filter()}
 $('moveTabs').append(button)
 return button
})
$('sort').innerHTML=options(['기본 순서',...labels.flatMap(s=>[s+' 낮은 순',s+' 높은 순'])])
$('ranges').innerHTML=labels.map((s,i)=>'<div class="range"><span class="'+(i===0||i===2?'hot':'')+'">'+s+' (F)</span><div class="flex">'+['최소','최대'].map(t=>'<input type="text" inputmode="'+(i>2?'text':'numeric')+'" placeholder="'+t+'" aria-label="'+s+' '+t+'">').join(' ~ ')+'</div></div>').join('')
const fields=[...document.querySelectorAll('#ranges input')],shortcuts=[[1,4],[5,10],[8,1],[9,-4]],quick=[...document.querySelectorAll('.quick .btn:not([id])')]
function choose(id){
 current=id
 document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-selected',b.id===id))
 $('who').textContent=dict[id]?.name||'전체 캐릭터'
 $('official').href=url(dict[id]||dict.ryu)+'frame'
 $('official').textContent=(dict[id]?'':'류 기준 ')+'공식 프레임 표 ↗'
 filter()
}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>choose(b.id))
$('theme').onclick=()=>{config.light=!config.light;apply()}
function apply(){
 document.documentElement.classList.toggle('light',config.light)
 $('light').checked=config.light
 $('theme').setAttribute('aria-pressed',config.light)
 $('theme').title=config.light?'다크 모드로 전환':'밝은 모드로 전환' 
 document.body.classList.toggle('tight',config.dense)
 $('notice').textContent=config.remember?'브라우저의 로컬 저장소에 화면 설정만 저장합니다. 시작 캐릭터는 다음에 열 때 적용됩니다.':'창을 닫으면 설정이 초기화됩니다.'
 try{if(config.remember)localStorage.setItem(prefKey,JSON.stringify(config));else localStorage.removeItem(prefKey)}catch{$('notice').textContent='이 브라우저에서는 현재 창에서만 설정이 유지됩니다.'}
}
for(let k in config){
 const el=$(k),prop=k==='start'?'value':'checked'
 el[prop]=config[k]
 el.onchange=()=>{config[k]=el[prop];if(k==='startFilter')selected=config.startFilter?0:-1;apply();if(k!=='light')render()}
}
$('gear').onclick=()=>$('prefs').showModal()
$('help').onclick=()=>$('guide').showModal()
document.querySelectorAll('.close').forEach(b=>b.onclick=()=>b.closest('dialog').close())
const metric=$('metric')
metric.innerHTML='<option value="-1">필터 선택</option>'+options(labels)
function editMetric(i){
 selected=i
 toggle()
}
metric.onchange=()=>editMetric(+metric.value)
$('done').onclick=()=>{editMetric(-1);metric.focus()}
$('filters').onkeydown=e=>{if(e.key==='Enter'||e.key==='Escape')$('done').click()}
function toggle(){
 metric.value=selected
 $('filters').hidden=selected<0
 document.querySelectorAll('.range').forEach((box,i)=>box.hidden=i!==selected)
 $('chips').replaceChildren()
 labels.forEach((label,i)=>{
  const a=fields[i*2],b=fields[i*2+1],l=a.value.trim(),h=b.value.trim()
  if(!l&&!h)return
  const v=l&&h?(l===h?l+'F':l+' ~ '+h+'F'):l?l+'F 이상':h+'F 이하'
  const chip=document.createElement('span'),edit=document.createElement('button'),remove=document.createElement('button')
  chip.className='chip'
  edit.textContent=label+' '+v
  edit.onclick=()=>{editMetric(i);a.focus()}
  remove.textContent='✕'
  remove.setAttribute('aria-label',label+' 조건 삭제')
  remove.onclick=()=>{a.value=b.value='';if(selected===i)selected=-1;filter()}
  chip.append(edit,remove)
  $('chips').append(chip)
 })
}
for(const b of [$('withpic'),$('down')])b.onclick=()=>{b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true');filter()}
function filter(){
 moveTabs.forEach(tab=>tab.setAttribute('aria-pressed',tab.value===$('kind').value))
 const bounds=fields.map((e,i)=>{
 let v=e.value.trim().replace('−','-')
 let bad=v&&!/^[+-]?\d+$/.test(v)
 e.style.borderColor=bad?'#ff7788':''
 return v?Number(v):i%2?Infinity:-Infinity
 })
 const words=$('q').value.toLowerCase().trim().split(/\s+/),kind=+$('kind').value-1
 const photoOnly=$('withpic').getAttribute('aria-pressed')==='true',downOnly=$('down').getAttribute('aria-pressed')==='true'
 results=data.filter(d=>(!photoOnly||d.pic)&&(!downOnly||d.r[8]==='D')&&(current==='system'||d.id===current)&&(kind<0||d.g===kind)&&words.every(w=>d.search.includes(w))&&d.nums.every((a,i)=>{
 let l=bounds[i*2],h=bounds[i*2+1]
 return l===-Infinity&&h===Infinity||l<=h&&a.length&&a[0]<=h&&a.at(-1)>=l
 }))
 const n=+$('sort').value,k=Math.floor((n-1)/2)
 if(n)results.sort((a,b)=>{
 let l=a.nums[k][0],r=b.nums[k][0]
 return l==null?+(r!=null):r==null?-1:(l-r)*(n%2?1:-1)
 })
 quick.forEach((b,i)=>b.setAttribute('aria-pressed',bounds[shortcuts[i][0]]===shortcuts[i][1]))
 $('cols').innerHTML='<span class="movehead">기술 / 커맨드</span><span class="band frames">프레임</span><span class="band adv">경직 차이</span>'+labels.map((s,i)=>'<button class="'+([0,2].includes(i)?'hot':'')+'">'+s+(k===i?n%2?' ↑':' ↓':' ↕')+'</button>').join('')+'<span></span>'
 $('cols').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{$('sort').value=2*i+1+(n===2*i+1?1:0);filter()})
 limit=80;render()
}
quick.forEach((b,i)=>b.onclick=()=>{
 const [j,v]=shortcuts[i],active=fields[j].value==v
 fields[j^1].value='';fields[j].value=active?'':v;filter()
})
$('reset').onclick=$('clear').onclick=()=>{$('withpic').setAttribute('aria-pressed',false);$('down').setAttribute('aria-pressed',false);selected=-1;fields.forEach(e=>e.value='');$('q').value='';$('kind').value=$('sort').value=0;filter()}
for(const el of [...fields,$('q'),$('kind'),$('sort')])el.oninput=filter
function cell(d,i){
 let s=d.r[5+i]||'—',v=d.nums[i],sub='',cls=''
 if((i===0||i===2)&&v.length)cls='hot'
 if(i===1&&v.length){sub='총 '+v[0]+'F';s=s.replace(/-/g,'–');if(s.length>10){s=v[0]+'F';sub='다단 판정'}}
 if(i===1&&s.includes('until'))s=s.split('-')[0]+'~착지'
 if(i===2&&s.includes('total')){s=s.split(' ')[0];sub='전체';cls=''}
 if(i===2&&s.includes('landing')){s=s.split(' ')[0];sub=s.includes('+')?'착지 포함':'착지 후'}
 if(i>=3&&v.length){cls=v[0]>0?'pos':v.at(-1)<0?'neg':'';if(/^\d+$/.test(s)&&+s>0)s='+'+s}
 if(s==='D')s='다운';return '<span data-title="'+labels[i]+'" class="val '+cls+'">'+esc(s)+(sub?'<small>'+esc(sub)+'</small>':'')+'</span>'
}
function frameText(v){
 if(v.includes('total frames'))return '전체 '+v.split(' ')[0]+'프레임'
 if(v.includes('after landing')){let a=v.split(' ')[0].split('+');return (a.length===2?a[0]+' + ':'')+'착지 후 '+a.at(-1)}
 return v.replace('until landing','착지').replace(/^D$/,'다운')
}
function detailPanel(d){
 const {r,x,pic,title,command}=d
 const media=pic&&config.photos
 const pair=(key,v)=>'<th scope="row">'+key+'</th><td>'+esc(v||'—')+'</td>'
 const props=[['대미지',11,'공격 속성',17],['캔슬',10,'콤보 보정',12],['드라이브 획득 · 히트',13,'드라이브 감소 · 가드',14],['슈퍼 아츠 게이지 획득',16,'드라이브 감소 · 퍼니시',15]]
 const stats=props.map(([a,i,b,j])=>'<tr>'+pair(a,r[i])+pair(b,r[j])+'</tr>').join('')
 const frames=labels.map((label,i)=>{
  let value=frameText(r[i+5])
  if(i>=3&&/^\d+$/.test(value)&&+value>0)value='+'+value
  return '<td>'+esc(value||'—')+'</td>'
 }).join('')
 const notes=r[18].split(' • ').filter(Boolean).map(t=>'<li>'+esc(t)+'</li>').join('')
 return '<div class="extra"><div class="breakdown'+(media?' hasclip':'')+'">'+(media?player(pic):'')+
 '<div class="numbers"><div class="inputline"><b>'+esc(title)+'</b> '+esc(r[19])+' <span class="cmd">'+esc(command)+'</span></div>'+
 '<table class="timings" aria-label="프레임과 경직 차이"><thead><tr>'+labels.map(t=>'<th scope="col">'+t+'</th>').join('')+'</tr></thead><tbody><tr>'+frames+'</tr></tbody></table>'+
 '<table class="specs" aria-label="공격과 게이지 상세 수치"><tbody>'+stats+'</tbody></table></div></div>'+
 (notes?'<ul class="notes">'+notes+'</ul>':'')+
 '<div class="sources"><a target="_blank" rel="noopener" href="'+url(x)+'frame">공식 프레임 표 ↗</a><a target="_blank" rel="noopener" href="'+url(x)+'movelist">공식 기술 목록 ↗</a></div></div>'
}
function row(d){
 const {x,pic,title,command,key,g,r,name}=d
 const shot=!config.photos?'':pic?'<img class="shot" loading="lazy" alt="'+esc(title)+' 대표 이미지" src="'+pics[pic]+'">':'<span class="shot blank" aria-hidden="true"></span>'
 return '<details><summary class="grid"><span class="move">'+shot+'<span><span class="meta">'+x.name+' · '+groups[g]+'</span><b>'+esc(title)+'</b><span class="cmd">'+esc(key||command)+'</span></span></span><span class="mobileband frames">프레임</span><span class="mobileband adv">경직 차이</span>'+labels.map((_,i)=>cell(d,i)).join('')+'<span class="chev">⌄</span></summary>'+detailPanel(d)+'</details>'
}
function render(append=false){
 toggle()
 $('count').textContent=results.length.toLocaleString()+'개 기술'
 $('empty').hidden=results.length>0
 if(!append){$('list').replaceChildren();bonusMoves()}
 $('list').insertAdjacentHTML('beforeend',results.slice(append?limit-80:0,limit).map(row).join(''))
 $('more').hidden=limit>=results.length
 $('more').textContent='더 보기  '+limit+' / '+results.length
}
$('more').onclick=()=>{limit+=80;render(true)}
$('toplink').onclick=()=>scrollTo(0,0)
onscroll=()=>{$('toplink').hidden=scrollY<500}
apply();choose(current)


