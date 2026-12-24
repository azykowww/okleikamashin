(() => {
  const tile = document.querySelector('.sample-car');
  const box = tile || document.querySelector('#palette');
  if (!box) return;
  const $ = sel => box.querySelector(sel);
  const brand = film => film.code.startsWith('K') ? 'KPMF' : 'ORACAL';
  const find = id => wrapFilms.find(f => f.code===id);
  const url = new URL(location.href);
  let current = find(url.searchParams.get('film')) || wrapFilms[0];
  const image = tile ? $('img') : $('.paint-scene img');
  const canvas = document.createElement('canvas');
  canvas.className = 'paint-layer';
  canvas.setAttribute('aria-hidden','true');
  if (tile && tile.classList.contains('card')) {
    const frame = document.createElement('figure');
    image.before(frame);
    frame.append(image);
  }
  image.after(canvas);
  const rgb = hex => hex.slice(1).match(/../g).map(s=>parseInt(s,16));
  const clamp = x => Math.min(1,Math.max(0,x));
  let draw;
  // Trace the painted panels on the studio coupe. Leave lamps, glass, wheels and trim intact.
  function prepare() {
    const w=canvas.width=1120, h=canvas.height=840;
    const ctx = canvas.getContext('2d',{willReadFrequently:true});
    ctx.drawImage(image,0,0,w,h);
    const source=ctx.getImageData(0,0,w,h).data;
    const frame=ctx.createImageData(w,h);
    const mask=new Path2D('M19 352 L21 308 Q34 290 49 289 L57 271 L95 253 L313 252 L367 222 Q475 146 566 174 Q611 182 669 269 L709 278 Q774 293 789 339 Q747 275 726 439 L601 446 Q598 284 555 281 Q510 276 486 446 L337 441 L309 380 L23 378 L10 358 Z M475 220 Q480 197 532 182 Q594 170 664 268 Q473 234 475 220 Z M47 281 Q45 272 103 268 Q271 260 426 271 L455 290 L270 285 L47 290 Z M90 321 L231 321 L236 371 L86 369 Z M316 373 L438 378 L461 438 L388 434 Z');
    ctx.clearRect(0,0,w,h);
    ctx.save();ctx.scale(w/800,h/600);ctx.fill(mask,'evenodd');ctx.restore();
    const shape=ctx.getImageData(0,0,w,h).data;
    const light=new Float32Array(w*h), mix=new Float32Array(w*h);
    for(let i=0,p=0;i<source.length;i+=4,p++){
      const r=source[i],g=source[i+1],b=source[i+2];
      const x=(p%w)*800/w, y=(p/w)*600/h;
      const lamp = x>48 && x<423 && Math.abs(y-271.5-.00014*(x-233)**2)<6 && r>g*1.25;
      const body=shape[i+3]/255;
      const saturation=clamp((r-b)*.067);
      mix[p]=lamp ? 0 : saturation*(body*.995+(1-body)*.98);
      light[p]=body*(r*.69+g*.25+b*.06)/192+(1-body)*(r*.45+g*.38+b*.17)/255;
    }
    const render = (film,target) => {
      const col=rgb(film.hex),shift=film.shift && rgb(film.shift);
      const spec={'Мат':.28,'Супермат':.16,'Сатин':.61,'Карбон':.52,'Соты':.5,'Шлифовка':.5,'Кокон':.45}[film.finish] ?? 1;
      const texture=film.finish;
      const data=frame.data;
      for(let p=0,i=0;p<light.length;p++,i+=4){
        let lum=light[p];
        const body=shape[i+3]>125;
        const x=p%w, y=(p/w)|0;
        const angle=shift ? clamp(.9-1.6*lum+.28*x/w) : 0;
        let grain=0;
        if(body && spec<.6){
          if(texture==='Карбон')grain=((x+(y>>2)*3)%9-4)*1.8;
          if(texture==='Шлифовка')grain=((y*71+x*.03)%11-5);
          if(texture==='Соты')grain=(x+(y>>3)*5)%11<2||y%8===0?-10:3;
          if(texture==='Кокон')grain=((y+x)%8-4)*1.5;
        }
        const shine=body ? clamp((lum-1)*3.2)*spec : 0;
        const exposure=body ? (.08+.96*lum)*(1-.14*(1-spec)) : lum;
        const a=mix[p];
        for(let c=0;c<3;c++){
          const pigment=shift ? col[c]*(1-angle)+shift[c]*angle : col[c];
          const channel=body ? pigment*exposure+grain+lum*lum*22 : (.56*pigment+28)*exposure;
          const value=channel+(255-channel)*shine;
          const original=source[i+c]*(body && lum>1 ? .57+.43*spec : 1);
          data[i+c]=original*(1-a)+a*value;
        }
        data[i+3]=255;
      }
      target.putImageData(frame,0,0);
    };
    if (!tile) {
      const black=document.createElement('canvas');
      black.width=w;black.height=h;black.className='black-car';
      black.setAttribute('aria-hidden','true');
      canvas.after(black);
      render(find('K75443'),black.getContext('2d'));
    }
    draw=film=>render(film,ctx);
    draw(current);
  }
  function load() {
    try { prepare(); } catch(error) {
      // Local browsers may block canvas pixel access on file: URLs.
      canvas.remove();
      if(location.protocol!=='file:')console.error(error);
    }
  }
  if(image.complete && image.naturalWidth) load();
  else image.addEventListener('load',load,{once:true});
  function chip(film,compact) {
    const el=document.createElement('button');
    el.type='button';
    el.className='film-chip';
    el.dataset.code=film.code;
    el.style.setProperty('--swatch',film.hex);
    el.style.setProperty('--shift',film.shift||film.hex);
    el.dataset.finish=film.finish;
    el.title=brand(film)+' '+film.code+' · '+film.name+' · '+film.finish;
    el.setAttribute('aria-label',el.title);
    el.setAttribute('aria-pressed',String(film===current));
    el.innerHTML='<i aria-hidden="true"></i>';
    if(!compact){
      const label=document.createElement('span');
      label.textContent=film.name;
      const code=document.createElement('small');
      code.textContent=film.code+' · '+film.finish;
      el.append(label,code);
    }
    el.onclick=()=>{
      choose(film);
      if(!tile && innerWidth<=900){
        // Keep the new finish in view when the user has scrolled down to the swatches.
        const header = document.querySelector('header').offsetHeight;
        const top = box.getBoundingClientRect().top;
        if(top<header-60)window.scrollBy({top:top-header+36,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
      }
    };
    return el;
  }
  function choose(film) {
    current=film;
    if (draw) draw(film);
    box.querySelectorAll('.film-chip').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.code===film.code)));
    if (tile) {
      $('.open-colours').href='vinil/?film='+film.code;
      $('.open-colours').setAttribute('aria-label','Открыть палитру · '+film.name);
      return;
    }
    $('#paint-code').textContent=(brand(film)==='KPMF'?'KPMF':'ORACAL 970RA')+' · '+film.code;
    $('#paint-title').textContent=film.name;
    $('#paint-info').textContent=film.family+' · '+film.finish+(film.shift?' · Перелив':'');
    $('.ask-paint').dataset.tell='Смена цвета — '+brand(film)+' '+film.code+' '+film.name+' ('+film.finish.toLowerCase()+')';
    url.hash='';
    url.searchParams.set('film',film.code);
    if(location.protocol!=='file:')history.replaceState(null,'',url.href);
  }
  if(tile){
    $('.quick-paints').replaceChildren(...wrapFilms.slice(0,5).map(f=>chip(f,true)));
    choose(current);
    return;
  }
  const filters=[$('#paint-brand'),$('#paint-family'),$('#paint-finish')];
  const search=$('.paint-search'),list=$('.film-chips');
  const normalize=s=>s.toLowerCase().replaceAll('ё','е').trim();
  for (const [i,key] of [[1,'family'],[2,'finish']]){
    const values=[...new Set(wrapFilms.map(f=>f[key]))];
    if(i===1)values.sort((a,b)=>a.localeCompare(b,'ru'));
    for(const text of values)filters[i].add(new Option(text,text));
  }
  function filter() {
    const words=normalize(search.value).split(/\s+/);
    const [company,family,finish]=filters.map(e=>e.value);
    const matches=wrapFilms.filter(f=>{
      const text=normalize([brand(f),f.family,f.finish,f.name,f.code,brand(f)==='ORACAL'?'970RA':'',f.shift?'перелив хамелеон':''].join(' '));
      return (!company||company===brand(f)) && (!family||family===f.family) && (!finish||finish===f.finish) && words.every(w=>text.includes(w));
    });
    list.replaceChildren(...matches.map(f=>chip(f,false)));
    list.scrollTop=0;
    $('.no-colours').hidden=!!matches.length;
    list.hidden=!matches.length;
    $('.paint-clear').disabled=!search.value&&!company&&!family&&!finish;
    $('#paint-count').textContent=matches.length===wrapFilms.length?String(matches.length):matches.length+' из '+wrapFilms.length;
    if(matches.length && !matches.includes(current))choose(matches[0]);
  }
  function reset(){
    search.value='';
    filters.forEach(el=>el.selectedIndex=0);
    filter();
  }
  function reveal() {
    const active=list.querySelector('[aria-pressed=true]');
    if(active)list.scrollTop=active.offsetTop-8;
  }
  filters.forEach(el=>el.onchange=filter);
  search.oninput=filter;
  $('.paint-clear').onclick=()=>{reset();reveal()};
  const divider=$('.divider');
  const compare=$('.compare');
  const knob=document.createElement("span");
  knob.className="slide-icon";
  knob.append(compare.querySelector("svg").cloneNode(true));
  divider.after(knob);
  compare.onclick=()=>{
    divider.hidden=!divider.hidden;
    compare.setAttribute('aria-pressed',String(!divider.hidden));
    $('.paint-scene').classList.toggle('split',!divider.hidden);
    divider.value=50;
    divider.oninput();
  };
  divider.oninput=()=>$('.paint-scene').style.setProperty('--cut',divider.value+'%');
  document.querySelectorAll('[data-look]').forEach(button=>button.onclick=()=>{
    reset();
    choose(find(button.dataset.look));
    reveal();
    box.scrollIntoView({block:'start'});
  });
  filter();choose(current);reveal();
})();
