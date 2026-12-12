/**
 * The site's human touches: handwriting that writes itself, lines that draw,
 * sections that slide in and numbers that count up.
 * Plain JavaScript (no React) so it also runs in the static site and previews.
 */
const script = `(()=>{
const d=document,root=d.documentElement;
if(!('IntersectionObserver' in window))return;
root.classList.add('js');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const revealSel='.numbers .item,.photo-wall .tile,.rows .row,.moment,.people .grid>div,.perks .tile,.reasons .grid>div,.post-card,.feature,.letter .portrait,.letter .words,.statements .list p,.chips li,.job,.quick a,.collage>*,.page-intro .display,.sentence .big,.help>*';
const io=new IntersectionObserver(es=>{for(const e of es){if(!e.isIntersecting)continue;const el=e.target;el.classList.add('in');io.unobserve(el);if(el.dataset.count)count(el);if(el.dataset.hands)for(const h of el.querySelectorAll(':scope>.hand.write'))h.classList.add('in')}},{rootMargin:'0px 0px -8% 0px',threshold:.12});
const groups=new Map();
for(const el of d.querySelectorAll(revealSel)){
  if(el.closest('.hero-photo'))continue;
  const p=el.parentElement,i=groups.get(p)||0;groups.set(p,i+1);
  el.style.setProperty('--delay',Math.min(i,6)*0.08+'s');
  el.classList.add('reveal');io.observe(el);
}
// A clipped note has no visible area, so watch its parent instead.
for(const el of d.querySelectorAll('.hand')){el.classList.add('write');const p=el.parentElement;if(p&&!p.dataset.hands){p.dataset.hands='1';io.observe(p)}}
for(const svg of d.querySelectorAll('.underline svg,.pointer svg,svg.sig')){
  svg.classList.add('draw');
  for(const p of svg.querySelectorAll('path')){try{p.style.setProperty('--len',Math.ceil(p.getTotalLength())+2)}catch(e){}}
  io.observe(svg);
}
for(const v of d.querySelectorAll('.numbers .value')){
  const t=v.firstChild;if(!t||t.nodeType!==3)continue;
  const m=t.textContent.match(/^(\\d+)(.*)$/);if(!m)continue;
  v.dataset.count=m[1];v.dataset.rest=m[2];
  const item=v.closest('.item')||v;item.dataset.count=m[1];
}
function count(item){
  const v=item.querySelector('.value')||item,t=v.firstChild;if(!t||reduce)return;
  const end=+item.dataset.count,rest=v.dataset.rest||'',t0=performance.now(),dur=1400;
  const step=n=>{const k=Math.min(1,(n-t0)/dur),e=1-Math.pow(1-k,3);t.textContent=Math.round(end*e)+rest;if(k<1)requestAnimationFrame(step)};
  t.textContent='0'+rest;requestAnimationFrame(step);
}
})();`

export function Motion() {
  return <script id="linno-motion" dangerouslySetInnerHTML={{ __html: script }} />
}
