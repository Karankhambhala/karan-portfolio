const tabs=[...document.querySelectorAll('[role=tab]')];
function selectTab(tab,focus=false){
  tabs.forEach(t=>{
    const active=t===tab;
    t.setAttribute('aria-selected',String(active));t.tabIndex=active?0:-1;
    const panel=document.getElementById(t.getAttribute('aria-controls'));if(panel)panel.hidden=!active;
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
const sticker=document.querySelector('.peel-sticker');
if(sticker)sticker.addEventListener('click',()=>sticker.setAttribute('aria-expanded',String(sticker.getAttribute('aria-expanded')!=='true')));
const dialog=document.getElementById('artwork-dialog');
if(dialog){
  const picture=dialog.querySelector('img'),caption=dialog.querySelector('p'),close=dialog.querySelector('.dialog-close');
  document.querySelectorAll('.artwork-trigger').forEach(trigger=>trigger.addEventListener('click',()=>{
    picture.src=trigger.dataset.artwork;picture.alt=trigger.dataset.title;caption.textContent=trigger.dataset.title;dialog.showModal();close.focus();
  }));
  close.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
}
