const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];

const dot=$('.cursor-dot'), ring=$('.cursor-ring');
let mx=0,my=0,rx=0,ry=0;
window.addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY;if(dot){dot.style.left=mx+'px';dot.style.top=my+'px'}});
function cursorLoop(){rx+=(mx-rx)*.15;ry+=(my-ry)*.15;if(ring){ring.style.left=rx+'px';ring.style.top=ry+'px'}requestAnimationFrame(cursorLoop)}cursorLoop();
$$('a,button,.tilt').forEach(el=>{el.addEventListener('mouseenter',()=>document.body.classList.add('cursor-hover'));el.addEventListener('mouseleave',()=>document.body.classList.remove('cursor-hover'))});

const progress=$('.scroll-progress span');
window.addEventListener('scroll',()=>{
  const h=document.documentElement.scrollHeight-innerHeight;
  progress.style.width=((scrollY/h)*100)+'%';
},{passive:true});

const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting)e.target.classList.add('visible')}),{threshold:.14});
$$('.reveal').forEach(el=>io.observe(el));

const heroStage=$('#heroStage');
if(heroStage){
  heroStage.addEventListener('pointermove',e=>{
    const r=heroStage.getBoundingClientRect();
    const x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5;
    $('.hero-image-wrap img').style.transform=`scale(1.055) translate(${x*-10}px,${y*-8}px)`;
    $$('.parallax-card',heroStage).forEach(card=>{
      const d=Number(card.dataset.depth||1);
      card.style.transform=`translate(${x*22*d}px,${y*18*d}px) rotateX(${y*-3}deg) rotateY(${x*3}deg)`;
    });
  });
  heroStage.addEventListener('pointerleave',()=>{
    $('.hero-image-wrap img').style.transform='scale(1.035)';
    $$('.parallax-card',heroStage).forEach(c=>c.style.transform='');
  });
}

$$('.tilt').forEach(card=>{
  card.addEventListener('pointermove',e=>{
    const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    card.style.transform=`perspective(800px) rotateX(${y*-4}deg) rotateY(${x*5}deg) translateY(-3px)`;
  });
  card.addEventListener('pointerleave',()=>card.style.transform='');
});

$$('.magnetic').forEach(el=>{
  el.addEventListener('pointermove',e=>{
    const r=el.getBoundingClientRect(),x=e.clientX-(r.left+r.width/2),y=e.clientY-(r.top+r.height/2);
    el.style.transform=`translate(${x*.12}px,${y*.12}px)`;
  });
  el.addEventListener('pointerleave',()=>el.style.transform='');
});

const modal=$('#questModal');
$$('[data-open-quest]').forEach(b=>b.addEventListener('click',()=>modal.showModal()));
$$('[data-close-quest]').forEach(b=>b.addEventListener('click',()=>modal.close()));
modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});

$$('[data-fill]').forEach(btn=>btn.addEventListener('click',()=>{$('#job').value=btn.dataset.fill;$('#job').focus()}));

const endpoint='https://rgildbavvurlchmxyskv.supabase.co/functions/v1/jobmongz-public-submit';
$('#questForm').addEventListener('submit',async e=>{
  e.preventDefault();
  const state=$('#submitState'), submit=$('.submit-btn');
  state.textContent='잡몽에게 보내는 중...';submit.disabled=true;
  try{
    const payload={
      job:$('#job').value.trim(),
      name:$('#name').value.trim(),
      contact:$('#contact').value.trim(),
      goal:'',
      budget:'',
      plan:'JOBMONGZ RELEASE CANDIDATE V4.4',
      website:$('#website')?.value||'',
      estimate:{source:'jobmongz-release-candidate-v4-4'}
    };
    const res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
    const data=await res.json().catch(()=>({}));
    if(!res.ok||!data.ok)throw new Error(data.error||'submit_failed');
    state.textContent='잘 받았어요. 잡몽이 직접 확인할게요.';
    $('#questForm').reset();
    modal.close();
    const toast=$('#toast');toast.classList.add('show');setTimeout(()=>toast.classList.remove('show'),3200);
  }catch(err){
    console.error(err);
    state.textContent='현재 미리보기 환경에서는 전송이 제한될 수 있습니다. 실제 배포 후 정상 작동합니다.';
  }finally{submit.disabled=false}
});


// V2 hero quest micro interaction
const heroQuestMap={
  'AI 업무자동화':{title:'AI Workflow 도입',progress:72},
  '신규사업 검증':{title:'신규사업 MVP 검증',progress:41},
  '온라인 판매 테스트':{title:'온라인 판매 30DAY',progress:58},
  '홈페이지 개선':{title:'브랜드·웹 개선',progress:66}
};
$$('[data-hero-quest]').forEach(btn=>btn.addEventListener('click',()=>{
  $$('[data-hero-quest]').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
  const d=heroQuestMap[btn.dataset.heroQuest];
  $('.project-title').textContent=d.title;
  $('.project-card .progress-row span:first-child').textContent=d.progress+'%';
  $('.project-card .progress-track i').style.width=d.progress+'%';
}));

// V2 sticky story
const storySteps=$$('[data-story-step]');
const storyNodes=$$('[data-story-node]');
const storyCards=$$('[data-story-card]');
const storyProgress=$('#storyProgress');
const storyStatus=$('#storyStatus');
const movingNote=$('#movingNote');
const noteEyebrow=$('#noteEyebrow');
const noteTitle=$('#noteTitle');
const noteSmall=$('#noteSmall');
const storyStations=$$('.station');

const storyData=[
  {
    status:'잡몽 작업중',
    eyebrow:'해야 하는데…',
    title:'AI를 회사에 한번 써보고 싶어요.',
    small:'아직 정리되지 않은 미뤄둔 일',
    caption:'일이 하나 들어왔어요.',
    captionTitle:'아직 답을 몰라도 괜찮습니다.',
    captionSmall:'잡몽은 ‘뭘 만들지’보다 ‘왜 계속 못했는지’부터 봅니다.'
  },
  {
    status:'잡몽이 정리중',
    eyebrow:'먼저 이것부터',
    title:'한 달 뒤 어디까지 되면 좋을까요?',
    small:'성공기준 · 범위 · 담당자 · 제약조건',
    caption:'뭘 해야 할지 정리합니다.',
    captionTitle:'문제를 작게 만들면 움직이기 시작합니다.',
    captionSmall:'사람·시간·예산·의사결정 구조를 보고 이번에 할 일을 딱 잘라냅니다.'
  },
  {
    status:'잡몽이 만드는중',
    eyebrow:'이제 만들어볼게요',
    title:'찾고, 만들고, 연결합니다.',
    small:'리서치 → 화면 → 문서 → Prototype',
    caption:'찾고, 만들기 시작합니다.',
    captionTitle:'회의록이 아니라 실제 형태가 생깁니다.',
    captionSmall:'필요한 자료와 사례를 찾고 고객이 볼 수 있는 결과물을 빠르게 만듭니다.'
  },
  {
    status:'잡몽이 해보는중',
    eyebrow:'진짜로 한번',
    title:'만든 걸 들고 현장에 던져봅니다.',
    small:'사용자 · 고객 · 내부 담당자의 실제 반응',
    caption:'실제로 한번 해봅니다.',
    captionTitle:'“괜찮아 보인다”보다 “써봤다”가 중요합니다.',
    captionSmall:'가능한 범위에서 실제 반응을 확인하고 작동하는 것과 막히는 것을 구분합니다.'
  },
  {
    status:'다음이 보이는중',
    eyebrow:'여기까지 해봤어요',
    title:'그래서, 다음은 이렇게 하면 됩니다. →',
    small:'작동한 것 · 안 된 것 · 다음 액션',
    caption:'여기까지 해봤어요.',
    captionTitle:'결과보다 더 중요한 건 다음 판단이 가능해지는 것.',
    captionSmall:'무엇을 계속할지, 바꿀지, 멈출지 결정할 수 있는 상태로 프로젝트를 끝냅니다.'
  }
];

let currentStory=0;
function setStory(i){
  currentStory=i;
  storyNodes.forEach((n,idx)=>n.classList.toggle('active',idx===i));
  storyCards.forEach((c,idx)=>c.classList.toggle('active',idx===i));
  storyStations.forEach((s,idx)=>s.classList.toggle('active',idx===i));
  if(storyProgress)storyProgress.style.height=((i/(storyData.length-1))*100)+'%';
  const d=storyData[i];
  if(storyStatus)storyStatus.textContent=d.status;
  if(movingNote){
    movingNote.classList.remove('stage-0','stage-1','stage-2','stage-3','stage-4','bump');
    void movingNote.offsetWidth;
    movingNote.classList.add('stage-'+i,'bump');
  }
  if(noteEyebrow)noteEyebrow.textContent=d.eyebrow;
  if(noteTitle)noteTitle.textContent=d.title;
  if(noteSmall)noteSmall.textContent=d.small;
}
setStory(0);
if(storySteps.length){
  const storyIO=new IntersectionObserver(entries=>{
    entries.forEach(e=>{
      if(e.isIntersecting){
        setStory(Number(e.target.dataset.storyStep));
      }
    })
  },{threshold:.55,rootMargin:'-10% 0px -25% 0px'});
  storySteps.forEach(s=>storyIO.observe(s));
}

// V2 simulator
const simData={
 ai:{
  badge:'30DAY PROJECT',title:'AI 업무자동화 30DAY',
  desc:'반복업무를 찾아 실제로 작동하는 AI Workflow를 한 개 이상 만들어 내부에서 테스트합니다.',
  flow:['업무흐름 파악','자동화 후보선정','Prototype','실사용 테스트'],
  done:'담당자가 실제로 써볼 수 있는 자동화 Workflow가 작동',
  price:'300만원부터 + VAT'
 },
 new:{
  badge:'30DAY PROJECT',title:'신규사업 MVP 검증',
  desc:'아이디어를 시장·고객·수익모델 관점에서 정리하고 최소 실행물로 실제 반응을 확인합니다.',
  flow:['문제·고객 정의','시장·경쟁 조사','MVP/제안 제작','첫 고객 반응'],
  done:'계속할지, 바꿀지, 멈출지 판단할 근거가 생김',
  price:'300만원부터 + VAT'
 },
 sales:{
  badge:'30DAY PROJECT',title:'온라인 판매 테스트',
  desc:'상품·가격·판매페이지·채널을 구성하고 실제 고객에게 노출해 초기 판매 가능성을 확인합니다.',
  flow:['상품·가격 정의','판매페이지 제작','채널 오픈','반응 분석'],
  done:'실제 고객 클릭·문의·구매 데이터가 남음',
  price:'300만원부터 + VAT'
 },
 web:{
  badge:'30DAY / PARTNER',title:'홈페이지 전환 개선',
  desc:'고객이 무엇을 보고 왜 문의해야 하는지부터 다시 설계하고 실제 랜딩페이지를 제작합니다.',
  flow:['고객·메시지 정의','구조·카피','페이지 제작','문의 테스트'],
  done:'고객이 이해하고 행동할 수 있는 웹페이지가 작동',
  price:'300만원부터 + VAT'
 },
 ir:{
  badge:'PARTNER / PROJECT',title:'지원사업·IR 실행 지원',
  desc:'단순 문서대행보다 사업논리·데이터·스토리·발표까지 하나의 프로젝트로 정리합니다.',
  flow:['과제/평가기준','데이터 조사','문서·장표','발표/Q&A'],
  done:'제출·발표 가능한 최종본과 대응 논리가 완성',
  price:'범위 협의'
 }
};
$$('[data-sim]').forEach(btn=>btn.addEventListener('click',()=>{
  $$('[data-sim]').forEach(b=>b.classList.remove('active'));btn.classList.add('active');
  const d=simData[btn.dataset.sim];
  $('#simBadge').textContent=d.badge;$('#simTitle').textContent=d.title;$('#simDesc').textContent=d.desc;
  $$('#simFlow div').forEach((el,i)=>el.querySelector('span').textContent=d.flow[i]);
  $('#simDone').textContent=d.done;$('#simPrice').textContent=d.price;
  const job=$('#job'); if(job && !job.value) job.placeholder=d.title+' 관련해서 지금 막혀 있는 상황을 적어주세요.';
}));

// subtle topbar compression
window.addEventListener('scroll',()=>{
  const bar=$('.topbar');
  if(!bar)return;
  bar.style.height=scrollY>120?'62px':'72px';
  bar.style.background=scrollY>120?'rgba(255,255,255,.94)':'rgba(255,255,255,.82)';
},{passive:true});


// V3 content config
(function applyContent(){
  const c=window.JOBMONG_CONTENT||{};
  if(c.hero){
    if($('#heroLine1')) $('#heroLine1').textContent=c.hero.line1||'';
    if($('#heroLine2')) $('#heroLine2').textContent=c.hero.line2||'';
    if($('#heroLine3')) $('#heroLine3').textContent=c.hero.line3||'';
    if($('#heroSubStrong')) $('#heroSubStrong').textContent=c.hero.subStrong||'';
  }
  if(c.pricing){
    if($('#partnerPrice')) $('#partnerPrice').textContent=c.pricing.partner||'';
    if($('#projectPrice')) $('#projectPrice').textContent=c.pricing.project||'';
  }
})();

// V3 intro transition
window.addEventListener('load',()=>{
  setTimeout(()=>{
    $('#pageLoader')?.classList.add('hide');
    const theme=$('#themeColor');
    if(theme) theme.setAttribute('content','#ffffff');
  },2600);
});

// Mobile menu
const menu=$('#mobileMenu'), menuToggle=$('#menuToggle'), menuClose=$('#menuClose');
function openMenu(){
  if(!menu)return;
  menu.classList.add('open');menu.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';
}
function closeMenu(){
  if(!menu)return;
  menu.classList.remove('open');menu.setAttribute('aria-hidden','true');document.body.style.overflow='';
}
menuToggle?.addEventListener('click',openMenu);
menuClose?.addEventListener('click',closeMenu);
$$('#mobileMenu a').forEach(a=>a.addEventListener('click',closeMenu));

// Scroll spy
const navSections=['story','how','why','services','archive'];
const navLinks=$$('[data-nav-section]');
const spyObserver=new IntersectionObserver(entries=>{
  entries.forEach(e=>{
    if(e.isIntersecting){
      navLinks.forEach(a=>a.classList.toggle('active',a.dataset.navSection===e.target.id));
    }
  })
},{rootMargin:'-25% 0px -60% 0px',threshold:.01});
navSections.forEach(id=>{const el=document.getElementById(id);if(el)spyObserver.observe(el)});

// Soft page wipe when moving by nav
$$('.nav a,.mobile-menu nav a').forEach(a=>{
  a.addEventListener('click',()=>{
    const wipe=$('#pageWipe');
    if(!wipe)return;
    wipe.classList.remove('run');void wipe.offsetWidth;wipe.classList.add('run');
  });
});

// Character context reactions
const chaeng=$('[data-mascot="chaeng"]'), yoon=$('[data-mascot="yoon"]');
if(chaeng&&yoon&&window.matchMedia('(min-width:1101px)').matches){
  const mascotObserver=new IntersectionObserver(entries=>{
    entries.forEach(e=>{
      if(!e.isIntersecting)return;
      if(e.target.id==='services'){
        chaeng.querySelector('span').textContent='상품 구조를 설명하고 있어요.';
        yoon.querySelector('span').textContent='범위를 딱 잘라보고 있어요.';
      }else if(e.target.id==='archive'){
        chaeng.querySelector('span').textContent='결과물을 모으고 있어요.';
        yoon.querySelector('span').textContent='다음 액션을 정리하고 있어요.';
      }else if(e.target.id==='simulator'){
        chaeng.querySelector('span').textContent='당신의 QUEST를 분류 중.';
        yoon.querySelector('span').textContent='실행방법을 계산 중.';
      }
    })
  },{threshold:.18});
  ['services','simulator','archive'].forEach(id=>{const el=document.getElementById(id);if(el)mascotObserver.observe(el)});
}

// Touch-friendly story on mobile: tap the cards to advance
if(window.matchMedia('(max-width:1100px)').matches){
  const canvas=$('.story-canvas');
  let mobileStoryIndex=0;
  canvas?.addEventListener('click',e=>{
    if(e.target.closest('button,a'))return;
    mobileStoryIndex=(mobileStoryIndex+1)%storyData.length;
    setStory(mobileStoryIndex);
  });
}



// V3.1 keyboard / accessibility polish
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    if(menu?.classList.contains('open')) closeMenu();
    if(modal?.open) modal.close();
  }
});

$$('[data-open-quest]').forEach(btn=>{
  btn.setAttribute('aria-haspopup','dialog');
  btn.setAttribute('aria-controls','questModal');
});

modal?.addEventListener('close',()=>{
  document.body.style.overflow='';
});

menuToggle?.setAttribute('aria-expanded','false');
menuToggle?.addEventListener('click',()=>menuToggle.setAttribute('aria-expanded','true'));
menuClose?.addEventListener('click',()=>menuToggle?.setAttribute('aria-expanded','false'));
$$('#mobileMenu a').forEach(a=>a.addEventListener('click',()=>menuToggle?.setAttribute('aria-expanded','false')));


// V4.3 — lightweight behavior analytics.
// Stored locally for QA; if window.dataLayer exists, events are also pushed there.
function jmTrack(name, detail={}){
  const event={name,detail,at:new Date().toISOString(),path:location.pathname};
  try{
    const key='jm_public_events_v1';
    const arr=JSON.parse(localStorage.getItem(key)||'[]');
    arr.push(event);
    localStorage.setItem(key,JSON.stringify(arr.slice(-100)));
  }catch(e){}
  if(Array.isArray(window.dataLayer)) window.dataLayer.push({event:name,...detail});
  window.dispatchEvent(new CustomEvent('jobmong:event',{detail:event}));
}

$$('[data-track]').forEach(el=>{
  el.addEventListener('click',()=>jmTrack(el.dataset.track,{label:(el.textContent||'').trim()}));
});

$$('[data-service]').forEach(btn=>{
  btn.addEventListener('click',()=>{
    const service=btn.dataset.service;
    const job=$('#job');
    if(!job)return;
    if(service==='partner'){
      job.placeholder='예: 대표가 직접 챙기던 기획/조사/프로젝트가 계속 밀리고 있습니다.';
    }else{
      job.placeholder='예: 몇 달째 미뤄둔 AI 도입/신규사업/웹 개선을 이번 달에 실제로 해보고 싶습니다.';
    }
  });
});

$$('[data-open-quest]').forEach(btn=>{
  btn.addEventListener('click',()=>jmTrack('quest_modal_open',{
    source:btn.dataset.track||'cta',
    service:btn.dataset.service||''
  }));
});

$$('[data-sim]').forEach(btn=>{
  btn.addEventListener('click',()=>jmTrack('simulator_select',{type:btn.dataset.sim}));
});

// Observe submit outcome from state changes without adding another network request.
const stateEl=$('#submitState');
if(stateEl){
  const submitObserver=new MutationObserver(()=>{
    const text=stateEl.textContent||'';
    if(text.includes('잘 받았어요')) jmTrack('quest_submit_success');
    if(text.includes('제한될 수 있습니다')) jmTrack('quest_submit_error');
  });
  submitObserver.observe(stateEl,{childList:true,characterData:true,subtree:true});
}
