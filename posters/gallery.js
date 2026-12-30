'use strict';
let items = [];
const grid=document.querySelector('#gallery-grid');
const viewer=document.querySelector('#viewer');
const viewerImage=document.querySelector('#viewer-image');
const viewerTitle=document.querySelector('#viewer-title');
const counter=document.querySelector('#counter');
const download=document.querySelector('#download');
const distance=document.querySelector('#distance');
const distanceInfo=document.querySelector('#distance-info');
const posterArea=document.querySelector('.poster-area');
let active=0, previousFocus=null;
function renderGallery() { items.forEach((item,index)=>{
  const article=document.createElement('article');article.className='tile'+(item.featured?' tile-featured':'');
  const button=document.createElement('button');button.type='button';button.className='poster-button';button.setAttribute('aria-label','Открыть плакат: '+item.title);
  const img=document.createElement('img');img.src=item.src;img.alt='Плакат «'+item.title+'»';img.loading=index===0?'eager':'lazy';img.decoding='async';
  const expand=document.createElement('span');expand.className='expand';expand.textContent='Увеличить ↗';expand.setAttribute('aria-hidden','true');button.append(img,expand);button.addEventListener('click',()=>openViewer(index));
  const details=document.createElement('div');details.className='tile-details';
  const group=document.createElement('div');const kicker=document.createElement('div');kicker.className='tile-kicker';kicker.textContent=item.type;const title=document.createElement('h3');title.textContent=item.title;group.append(kicker,title);
  const link=document.createElement('a');link.href=item.src;link.download=item.src.split('/').pop();link.textContent='Скачать ↓';details.append(group,link);article.append(button,details);grid.append(article);
}); }
function updateViewer(){const item=items[active];viewerImage.src=item.src;viewerImage.alt='Плакат «'+item.title+'»';viewerTitle.textContent=item.title;counter.textContent=`${active+1} / ${items.length}`;download.href=item.src;download.download=item.src.split('/').pop();document.querySelector('#original').href=item.src;history.replaceState(null,'',`#poster-${item.id}`);}
function openViewer(index){previousFocus=document.activeElement;active=index;updateViewer();viewer.showModal();document.body.style.overflow='hidden';document.querySelector('#close-viewer').focus();}
function move(step){active=(active+step+items.length)%items.length;updateViewer();}
function clearDistance(){distance.setAttribute('aria-pressed','false');posterArea.classList.remove('distance');distanceInfo.hidden=true;}
document.querySelector('#close-viewer').addEventListener('click',()=>viewer.close());
document.querySelector('#prev').addEventListener('click',()=>move(-1));document.querySelector('#next').addEventListener('click',()=>move(1));
distance.addEventListener('click',()=>{const on=distance.getAttribute('aria-pressed')!=='true';distance.setAttribute('aria-pressed',String(on));posterArea.classList.toggle('distance',on);distanceInfo.hidden=!on;});
viewer.addEventListener('close',async()=>{if(document.fullscreenElement)await document.exitFullscreen().catch(()=>{});clearDistance();document.body.style.overflow='';history.replaceState(null,'',location.pathname+location.search);previousFocus?.focus();});
viewer.addEventListener('click',event=>{if(event.target===viewer)viewer.close();});
viewer.addEventListener('keydown',event=>{if(event.key==='ArrowLeft'){event.preventDefault();move(-1)}if(event.key==='ArrowRight'){event.preventDefault();move(1)}});
const viewerStatus=document.querySelector('#viewer-status');
viewerImage.addEventListener('error',()=>{viewerStatus.textContent='Не удалось загрузить плакат. Попробуйте открыть оригинал.';});
viewerImage.addEventListener('load',()=>{viewerStatus.textContent='';});
document.querySelector('#fullscreen').onclick=async()=>{
  try { if(document.fullscreenElement)await document.exitFullscreen();else if(document.querySelector('.viewer-frame').requestFullscreen)await document.querySelector('.viewer-frame').requestFullscreen();else viewerStatus.textContent='Полноэкранный режим недоступен; крупный просмотр остаётся доступен.'; }
  catch {viewerStatus.textContent='Браузер не разрешил полный экран; крупный просмотр доступен.';}
};
document.addEventListener('fullscreenchange',()=>{document.querySelector('#fullscreen').textContent=document.fullscreenElement?'Выйти из полного экрана':'На весь экран';});
async function loadGallery(){
  const status=document.querySelector('#gallery-status'),controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);
  try{
    const response=await fetch('posters.json',{signal:controller.signal,cache:'no-cache'});
    if(!response.ok)throw new Error('manifest unavailable');
    const data=await response.json();
    if(!Array.isArray(data)||!data.length||new Set(data.map(p=>p.id)).size!==data.length||data.some(p=>!/^[a-z0-9-]+$/.test(p.id)||!/^[a-z0-9-]+\.(png|jpe?g|webp)$/.test(p.file)||!p.title))throw new Error('invalid manifest');
    items=data.map((p,index)=>({...p,src:`images/${p.file}`,type:p.type||'Рекламная концепция',featured:index===0}));
    renderGallery();status.hidden=true;
    const selected=items.findIndex(p=>`#poster-${p.id}`===location.hash);if(selected>=0){openViewer(selected);previousFocus=grid.querySelectorAll('button')[selected];}
  }catch{status.setAttribute('role','alert');status.textContent='Не удалось загрузить галерею. ';const retry=document.createElement('button');retry.textContent='Повторить';retry.onclick=()=>location.reload();status.append(retry);}
  finally{clearTimeout(timer);}
}
loadGallery();
