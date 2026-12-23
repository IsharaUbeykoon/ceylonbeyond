(() => {
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const cfg=window.CB_CONFIG||{};
const menu=$('.menu'),nav=$('.nav'),siteHeader=$('#siteHeader');
if(menu&&nav){
 const closeMenu=()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Open navigation');};
 const openMenu=()=>{nav.classList.add('open');menu.setAttribute('aria-expanded','true');menu.setAttribute('aria-label','Close navigation');};
 menu.addEventListener('click',()=>menu.getAttribute('aria-expanded')==='true'?closeMenu():openMenu());
 $$('.nav a',nav).forEach(a=>a.addEventListener('click',closeMenu));
 document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu();});
 document.addEventListener('click',e=>{if(menu.getAttribute('aria-expanded')==='true'&&!siteHeader?.contains(e.target))closeMenu();});
 window.addEventListener('resize',()=>{if(innerWidth>980)closeMenu();},{passive:true});
}
if(siteHeader){
 const syncHeader=()=>siteHeader.classList.toggle('is-scrolled',window.scrollY>12);
 syncHeader();window.addEventListener('scroll',syncHeader,{passive:true});
 const current=location.pathname.split('/').pop()||'index.html';
 $$('.nav a[href]',siteHeader).forEach(a=>{if(a.getAttribute('href')===current){a.classList.add('active');a.setAttribute('aria-current','page');}else{a.classList.remove('active');a.removeAttribute('aria-current');}});
}
const year=$('#year');if(year)year.textContent=new Date().getFullYear();
const data=Array.isArray(window.CB_GALLERY)?window.CB_GALLERY:[];
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const hero=$('[data-hero-carousel]');
if(hero&&data.length){
 const groups=['nature','wildlife','heritage','people','food'], selected=[], seen=new Set();
 // deterministic round-robin selection from the real catalogue, no hard-coded image list
 for(let round=0;round<8;round++) for(const cat of groups){
   const list=data.filter(x=>x.category===cat); const item=list[round];
   if(item&&!seen.has(item.src)){selected.push(item);seen.add(item.src);}
 }
 data.forEach(x=>{if(selected.length<12&&!seen.has(x.src)){selected.push(x);seen.add(x.src);}});
 const layers=[$('.hero-slide-a',hero),$('.hero-slide-b',hero)].filter(Boolean);
 const dots=$('.hero-dots',hero),count=$('.hero-count',hero),caption=$('.hero-caption',hero),sub=$('.hero-subcaption',hero);
 if(layers.length===2&&selected.length){
  let index=0,front=0,timer=null,touchX=0,locked=false;
  const updateDots=()=>{$$('button',dots).forEach((b,i)=>{b.setAttribute('aria-current',String(i===index));});};
  const go=(n,instant=false)=>{
   index=(n+selected.length)%selected.length;const item=selected[index],incoming=layers[1-front],outgoing=layers[front];
   const show=()=>{incoming.src=item.src;incoming.alt=item.alt||'Sri Lankan travel photograph';incoming.setAttribute('aria-hidden','false');incoming.classList.add('is-active');outgoing.classList.remove('is-active');outgoing.setAttribute('aria-hidden','true');front=1-front;locked=false;};
   locked=true;
   if(instant){outgoing.classList.remove('is-active');incoming.src=item.src;incoming.alt=item.alt||'Sri Lankan travel photograph';incoming.classList.add('is-active');front=1-front;locked=false;}
   else {const image=new Image();image.onload=show;image.onerror=()=>{locked=false;};image.src=item.src;}
   if(caption)caption.textContent=item.categoryLabel||item.title||'Discover Sri Lanka';
   if(sub)sub.textContent=item.title||'A different way to discover the island';
   if(count)count.textContent=String(index+1).padStart(2,'0')+' / '+String(selected.length).padStart(2,'0');
   updateDots();const next=selected[(index+1)%selected.length];if(next){const preload=new Image();preload.src=next.src;}
  };
  dots.innerHTML=selected.map((_,i)=>`<button type="button" aria-label="Show photograph ${i+1}" aria-current="${i===0}" data-slide="${i}"></button>`).join('');
  const stop=()=>{if(timer){clearInterval(timer);timer=null;}};
  const start=()=>{if(!reduced&&selected.length>1&&!timer&&!document.hidden&&!matchMedia('(prefers-reduced-motion: reduce)').matches)timer=setInterval(()=>{if(!locked)go(index+1);},5200);};
  const restart=()=>{stop();start();};
  $('.hero-prev',hero)?.addEventListener('click',()=>{go(index-1);restart();});
  $('.hero-next',hero)?.addEventListener('click',()=>{go(index+1);restart();});
  dots.addEventListener('click',e=>{const b=e.target.closest('[data-slide]');if(b){go(Number(b.dataset.slide));restart();}});
  hero.addEventListener('mouseenter',stop);hero.addEventListener('mouseleave',start);
  hero.addEventListener('focusin',stop);hero.addEventListener('focusout',start);
  hero.addEventListener('touchstart',e=>{touchX=e.changedTouches[0].clientX;},{passive:true});
  hero.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-touchX;if(Math.abs(dx)>45){go(index+(dx<0?1:-1));restart();}},{passive:true});
  document.addEventListener('visibilitychange',()=>document.hidden?stop():start());
  // Initialize both layers so the first transition always has two valid image elements.
  layers[0].src=selected[0].src;layers[0].alt=selected[0].alt||'Sri Lankan travel photograph';layers[0].classList.add('is-active');
  const second=selected[1];if(second){const pre=new Image();pre.onload=()=>{layers[1].src=second.src;};pre.src=second.src;}
  index=0;front=0;if(count)count.textContent='01 / '+String(selected.length).padStart(2,'0');
  if(caption)caption.textContent=selected[0].categoryLabel||selected[0].title;
  if(sub)sub.textContent=selected[0].title||'Your journey starts here';updateDots();start();
 }
}
// progressive reveal
const reveal=$$('.card,.feature-row');if('IntersectionObserver'in window){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');io.unobserve(e.target);}}),{threshold:.08});reveal.forEach(x=>{x.classList.add('reveal');io.observe(x);});}else reveal.forEach(x=>x.classList.add('visible'));
// Catalog live search; query-string search is supported for inbound homepage searches.
const search=$('#catalogSearch'),cards=$$('.catalog-card'),counter=$('#catalogCount');
if(search&&cards.length){const params=new URLSearchParams(location.search);search.value=params.get('q')||'';const filter=()=>{const q=search.value.trim().toLocaleLowerCase();let n=0;cards.forEach(c=>{const match=!q||c.textContent.toLocaleLowerCase().includes(q);c.hidden=!match;if(match)n++;});if(counter)counter.textContent=`${n} result${n===1?'':'s'}`;};search.addEventListener('input',filter);filter();}
const homeSearch=$('.searchbox');if(homeSearch){homeSearch.addEventListener('submit',e=>{const q=$('#q')?.value.trim();if(!q){e.preventDefault();$('#q')?.focus();}});}
// Gallery and accessible lightbox
const gallery=$('#gallery'),filters=$('#filters'),lightbox=$('#lightbox'),esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let shown=[];
const close=()=>{if(!lightbox)return;lightbox.classList.remove('open');document.body.style.overflow='';const im=$('img',lightbox);if(im)im.removeAttribute('src');};
const open=item=>{if(!lightbox||!item)return;lightboxIndex=Math.max(0,shown.indexOf(item));const im=$('img',lightbox);im.src=item.src;im.alt=item.alt||item.title||'Sri Lanka';const count=$('.lightbox-count',lightbox);if(count)count.textContent=(lightboxIndex+1)+' / '+shown.length;lightbox.classList.add('open');document.body.style.overflow='hidden';};
const moveLightbox=delta=>{if(!shown.length)return;lightboxIndex=(lightboxIndex+delta+shown.length)%shown.length;open(shown[lightboxIndex]);};
if(gallery){
 const draw=(filter='all')=>{shown=data.filter(x=>filter==='all'||x.category===filter);gallery.classList.add('is-changing');window.setTimeout(()=>{gallery.innerHTML=shown.length?shown.map((x,i)=>`<figure class="gallery-item" style="--item-index:${i%12}" tabindex="0" role="button" aria-label="Open ${esc(x.alt||x.title)}" data-index="${i}"><img src="${esc(x.thumb||x.src)}" data-full="${esc(x.src)}" alt="${esc(x.alt||x.title)}" loading="lazy" decoding="async"><figcaption><span>${esc(x.categoryLabel||x.title||'Explore Sri Lanka')}</span><b>View photograph ↗</b></figcaption></figure>`).join(''):'<div class="empty-gallery">No photographs in this category yet.</div>';gallery.classList.remove('is-changing');},100);};
 draw();
 filters?.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{filters.querySelectorAll('.filter').forEach(x=>{x.classList.remove('active');x.setAttribute('aria-pressed','false');});b.classList.add('active');b.setAttribute('aria-pressed','true');draw(b.dataset.filter);}));
 gallery.addEventListener('click',e=>{const el=e.target.closest('[data-index]');if(el)open(shown[Number(el.dataset.index)]);});
 gallery.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('[data-index]')){e.preventDefault();open(shown[Number(e.target.dataset.index)]);}});
 lightbox?.querySelector('.lightbox-close')?.addEventListener('click',close);lightbox?.querySelector('.lightbox-prev')?.addEventListener('click',()=>moveLightbox(-1));lightbox?.querySelector('.lightbox-next')?.addEventListener('click',()=>moveLightbox(1));lightbox?.addEventListener('click',e=>{if(e.target===lightbox)close();});document.addEventListener('keydown',e=>{if(e.key==='Escape')close();if(lightbox?.classList.contains('open')&&e.key==='ArrowRight')moveLightbox(1);if(lightbox?.classList.contains('open')&&e.key==='ArrowLeft')moveLightbox(-1);});
}
// Form delivery is confirmed only after the API confirms both storage and notification attempt.
const form=$('#journeyForm');
if(form){form.addEventListener('submit',async e=>{e.preventDefault();const status=$('#formStatus'),btn=form.querySelector('[type="submit"]'),fd=new FormData(form),payload=Object.fromEntries(fd.entries());payload.source='Ceylon Beyond Website';if(payload.website){status.textContent='Unable to submit this request.';return;}if(!form.reportValidity())return;const endpoint=cfg.apiEndpoint||cfg.endpoint;if(!endpoint){status.textContent='Online enquiries are not connected yet. Please contact us by WhatsApp or email.';return;}btn.disabled=true;btn.textContent='Sending…';status.textContent='Sending your enquiry securely…';try{const r=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'submitEnquiry',...payload})});const result=await r.json();if(!r.ok||!result.ok)throw new Error(result.error||'Submission could not be confirmed.');status.textContent='Thank you. Your enquiry has been received. Reference: '+result.leadId;form.reset();}catch(err){status.textContent='We could not confirm delivery. Please try WhatsApp or email. Your entered details have been kept.';}finally{btn.disabled=false;btn.textContent='Send journey request ↗';}});}
})();
