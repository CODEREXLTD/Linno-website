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
for(const svg of d.querySelectorAll('.underline svg,.pointer svg,svg.sig,.circled svg,.hc-pointer svg')){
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
// V8 hero: deal the photos onto the table, follow the mouse a little, and show the time in Dhaka.
for(const hero of d.querySelectorAll('.hero-collage')){
  requestAnimationFrame(()=>requestAnimationFrame(()=>hero.classList.add('in')));
  const stack=hero.querySelector('[data-parallax]');
  if(stack&&!reduce&&matchMedia('(pointer: fine)').matches){
    let raf=0;
    hero.addEventListener('pointermove',ev=>{
      cancelAnimationFrame(raf);
      raf=requestAnimationFrame(()=>{const r=stack.getBoundingClientRect();
        const x=Math.max(-1,Math.min(1,(ev.clientX-(r.left+r.width/2))/(r.width/1.4)));
        const y=Math.max(-1,Math.min(1,(ev.clientY-(r.top+r.height/2))/(r.height/1.4)));
        stack.style.setProperty('--mx',x.toFixed(3));stack.style.setProperty('--my',y.toFixed(3));});
    });
    hero.addEventListener('pointerleave',()=>{stack.style.setProperty('--mx',0);stack.style.setProperty('--my',0)});
  }
}
const clocks=d.querySelectorAll('[data-dhaka-clock]');
if(clocks.length){
  const fmt=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Dhaka',hour:'numeric',minute:'2-digit',hour12:true});
  const hourOf=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Dhaka',hour:'numeric',hour12:false});
  const doing=h=>h<8?'the team is asleep, we will reply in the morning':h<10?'first coffee, then standup':h<13?'the team is deep in code':h<14?'lunch break in the office':h<17?'shipping updates as we speak':h<18?'coffee number three':h<22?'wrapping up the day':'a few night owls are still online';
  const tick=()=>{const now=new Date(),h=+hourOf.format(now)%24;
    const text='Right now in Dhaka: '+fmt.format(now).toLowerCase()+' · '+doing(h);
    for(const c of clocks)c.textContent=text};
  tick();setInterval(tick,30000);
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
