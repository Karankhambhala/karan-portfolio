const tabs=[...document.querySelectorAll('[role=tab]')];
function selectTab(tab,focus=false){
  tabs.forEach(t=>{
    const active=t===tab;
    t.setAttribute('aria-selected',String(active));t.tabIndex=active?0:-1;
    const panel=document.getElementById(t.getAttribute('aria-controls'));if(panel){
      const wasHidden=panel.hidden;panel.hidden=!active;
      if(active&&wasHidden&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
        panel.classList.remove('panel-enter');void panel.offsetWidth;panel.classList.add('panel-enter');
      }
    }
  });
  if(focus)tab.focus();
}
tabs.forEach((tab,index)=>{
  tab.addEventListener('click',()=>selectTab(tab));
  tab.addEventListener('keydown',event=>{
    let target=null;
    if(event.key==='ArrowRight')target=tabs[(index+1)%tabs.length];
    if(event.key==='ArrowLeft')target=tabs[(index-1+tabs.length)%tabs.length];
    if(event.key==='Home')target=tabs[0];
    if(event.key==='End')target=tabs.at(-1);
    if(target){event.preventDefault();selectTab(target,true);}
  });
});
const dialog=document.getElementById('artwork-dialog');
if(dialog){
  const picture=dialog.querySelector('img'),caption=dialog.querySelector('p'),close=dialog.querySelector('.dialog-close');
  document.querySelectorAll('.artwork-trigger').forEach(trigger=>trigger.addEventListener('click',()=>{
    picture.src=trigger.dataset.artwork;picture.alt=trigger.dataset.title;caption.textContent=trigger.dataset.title;dialog.showModal();close.focus();
  }));
  close.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
}

// Use the browser's webmail composer, with an explicit copy option for visitors
// who prefer a desktop mail app or another email service.
document.querySelectorAll('.copy-email').forEach(button=>{
  button.addEventListener('click',async()=>{
    const address=button.dataset.email;
    let copied=false;
    try { if(navigator.clipboard){await navigator.clipboard.writeText(address);copied=true;} } catch {}
    if(!copied){
      const input=document.createElement('textarea');
      input.value=address;input.setAttribute('readonly','');input.style.position='fixed';input.style.opacity='0';
      document.body.append(input);input.select();
      try{copied=document.execCommand('copy');}catch{}
      input.remove();button.focus();
    }
    button.textContent=copied?'Copied ✓':address;
    button.dataset.copied=String(copied);
    button.setAttribute('aria-live','polite');
    if(copied){clearTimeout(button._reset);button._reset=setTimeout(()=>{button.textContent='Copy email';delete button.dataset.copied;},2200);}
  });
});

// Scroll-triggered reveals only affect offscreen content and are progressive
// enhancement. Reduced-motion settings and no-JS browsing remain fully usable.
const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
if(!reduceMotion.matches && 'IntersectionObserver' in window){
  const revealTargets=document.querySelectorAll(
    '.section > h2, .section > p:not(.mono), .project, .poster, .interest, .be-identity, .be-posters > .media, .be-statement > *, .case .section > .media, .info-grid > article, .screen, .type-row > div, .collection-card, .story-statement > *, .video-feature, .contact-links'
  );
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(entry.isIntersecting){
        entry.target.classList.add('is-visible');observer.unobserve(entry.target);
      }
    }
  },{threshold:0,rootMargin:'0px 0px -24px 0px'});
  revealTargets.forEach(el=>{
    const rect=el.getBoundingClientRect();
    // Avoid hiding anything visible at first load, including link targets.
    if(rect.top>window.innerHeight+20 && !el.closest('[hidden]')){
      const siblingIndex=Array.from(el.parentElement.children).indexOf(el);
      el.style.setProperty('--reveal-delay',Math.min(siblingIndex%4*55,165)+'ms');
      el.classList.add('motion-reveal');observer.observe(el);
    }
  });
  // In-page jumps and keyboard navigation must never leave focused content hidden.
  document.addEventListener('focusin',e=>{
    const target=e.target.closest('.motion-reveal');if(target){target.classList.add('is-visible');observer.unobserve(target);}
  });
  reduceMotion.addEventListener('change',event=>{
    if(event.matches){observer.disconnect();document.querySelectorAll('.motion-reveal').forEach(el=>el.classList.add('is-visible'));}
  });
  // Decorative stickers pop in once when entering the viewport.
  const stickerObserver=new IntersectionObserver(entries=>{
    for(const entry of entries){if(entry.isIntersecting){
      entry.target.classList.remove('sticker-pending');
      entry.target.classList.add('sticker-popped');
      stickerObserver.unobserve(entry.target);
    }}
  },{threshold:0,rootMargin:'0px 0px 0px 0px'});
  document.querySelectorAll('.portfolio-sticker:not(.portrait-sticker-anchor .portfolio-sticker)').forEach(el=>{
    if(el.getBoundingClientRect().top>window.innerHeight+20){el.classList.add('sticker-pending');stickerObserver.observe(el);}
  });
  reduceMotion.addEventListener('change',event=>{
    if(event.matches){stickerObserver.disconnect();document.querySelectorAll('.sticker-pending').forEach(el=>el.classList.remove('sticker-pending'));}
  });
  const progress=document.createElement('div');progress.className='scroll-progress';progress.setAttribute('aria-hidden','true');document.body.prepend(progress);
  let pending=false;
  function updateProgress(){
    const scrollable=document.documentElement.scrollHeight-window.innerHeight;
    progress.style.transform='scaleX('+ (scrollable>0?Math.max(0,Math.min(1,window.scrollY/scrollable)):0) +')';
    pending=false;
  }
  function requestProgress(){if(!pending){pending=true;requestAnimationFrame(updateProgress);}}
  window.addEventListener('scroll',requestProgress,{passive:true});
  window.addEventListener('resize',requestProgress,{passive:true});
  window.addEventListener('load',requestProgress);
  requestProgress();
}

