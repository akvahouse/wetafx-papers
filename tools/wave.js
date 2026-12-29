/* Original drawing. The cross-sections follow the swell, curl and falling lip.
   Static droplets are rasterised once. Only the surface spray moves. */
(() => {
  const canvas = document.getElementById('wave');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const button = document.getElementById('wave-toggle');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const background = document.createElement('canvas');
  const ink = background.getContext('2d');
  const {sin, cos, pow, PI} = Math;
  let seed;
  const rand = () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296;
  const scatter = () => rand() + rand() + rand() + rand() - 2;
  const clamp = v => Math.max(0, Math.min(1, v));
  const spray = [];
  let dark, width, height;
  const palette = [
    ['#071773','#1028b2','#1642ed','#1c60ff','#4d99ff','#9ad9ff','#f4faff'],
    ['#2960dd','#3578f8','#4c8dff','#699fff','#80c0ff','#a2d7ff','#dffaff']
  ];
  function dot(c, x, y, size, opacity, color) {
    c.globalAlpha = clamp(opacity);
    c.fillStyle = palette[dark][color];
    c.fillRect(x, y, size, size);
  }
  function bezier(a, b, c, d, t) {
    const u = 1 - t;
    return a*u*u*u + 3*b*t*u*u + 3*c*t*t*u + d*t*t*t;
  }
  function section(v) {
    const shift = v*v;
    const irregular = 9*sin(14*v) + 3*sin(30*v) + 2*sin(55*v);
    const x = 432 + 536*shift + 25*v;
    const y = 205 + 129*shift + irregular;
    const lower = 305 + 64*v;
    const peak = 313 + 98*v + 100*shift + irregular;
    const crest = 89 - 35*sin(v*PI) + 21*shift + irregular;
    const tip = peak - 101 - 26*sin(4*v) + irregular;
    const edge = crest + 81 - irregular*1.9 + 37*sin(9*v);
    return [
      [-30, lower-20, 185, lower+46, x-12, lower+12, x, y],
      [x, y, x+13, y-80+100*shift, peak+115+145*shift, crest, peak, crest],
      [peak, crest, peak-62, crest-3, tip-15, crest+42, tip, edge],
      [tip, edge, tip+9, edge+29, tip+36, edge+32, tip+39, edge+16]
    ];
  }
  function draw() {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    dark = Number(document.documentElement.dataset.theme === 'dark');
    const pixelRatio = Math.min(devicePixelRatio, 2);
    width = Math.min(2500, Math.round(rect.width*pixelRatio));
    height = Math.round(rect.height*pixelRatio);
    canvas.width = background.width = width;
    canvas.height = background.height = height;
    ink.setTransform(width/900, 0, 0, height/410, 0, 0);
    seed = 11706;
    spray.length = 0;
    for (let x=64; x<900; x+=22) for (let y=32; y<385; y+=22) {
      dot(ink,x,y,1.3,.14,2);
    }
    for (const [x,y] of [[132,120],[180,269],[565,37],[680,203],[821,178]]) {
      ink.globalAlpha = .58;
      ink.fillStyle = palette[dark][2];
      ink.fillRect(x-5,y,11,1);
      ink.fillRect(x,y-5,1,11);
    }

    // Fine layers of wind-blown spray trail off behind the breaking crest.
    for (let i=0; i<20300; ++i) {
      const t=rand(), v=rand();
      const x=337+607*t+scatter()*4;
      const y=56 + 52*v + 198*t*t*(3-2*t) + (22*v-15)*sin(12*t+v)
        + 5*cos(29*t+10*v) + scatter()*(6+pow(rand(),3)*29);
      dot(ink,x,y,.52+rand()*1.2, (.19+.61*rand())*clamp(t*10), v<.4 ? 3:2);
    }
    // Surface strands are denser around the turn. Leave gaps between packets.
    for (let i=0; i<540; ++i) {
      const v = i/540;
      const curve = section(v);
      const phase = v*38;
      const density = .78+.2*sin(v*63)+.19*cos(v*98);
      const looseness = 1.4+rand()*3+pow(rand(),8)*14;
      const count = 286;
      for (let n=0; n<count; ++n) {
        const u=(n+rand())/count;
        const pos=u<.43?u/.43:u<.7?1+(u-.43)/.27:2+(u-.7)/.24;
        const index=Math.floor(pos);
        const f=pos-index;
        const [x1,y1,x2,y2,x3,y3,x4,y4]=curve[index];
        const foam=clamp((u-.58)*2.8);
        const roll=sin(u*17+phase)*4 + 2.7*cos(37*u+v*24) + 1.3*sin(80*u+phase);
        const spread=looseness*(.27+foam*2.4)+pow(rand(),8)*foam*24;
        let x = bezier(x1,x2,x3,x4,f) + roll + scatter()*spread;
        let y = bezier(y1,y2,y3,y4,f) + roll + scatter()*spread;
        const depth=clamp((1-v)*12) * clamp((x-24)/230);
        let color=Math.floor(clamp(.39+.23*sin(phase+u*12)+.18*sin(v*49-u*18)+.21*foam+scatter()*.15-.21*sin(u*4.7))*5);
        if (rand()<.025+foam*.36) color=6;
        const alpha=depth * density * (.46+rand()*.94) * (1-foam*.35);
        dot(ink,x,y,.72+rand()*1.45+foam*.18,alpha,color);
      }
    }
    // Isolated spray follows ballistic arcs over the crest.
    for (let i=0; i<5700; ++i) {
      const v = rand(), t=rand(), side=rand()>.32?-1:1;
      const x=290+215*v*v+scatter()*57;
      const y=82+52*v*v+scatter()*25;
      const dx=side*(55+185*rand()), dy=rand()*196;
      const size=.66+pow(rand(),5)*2.45;
      const color=1+Math.floor(rand()*4);
      const a=(1-t*.86)*(.32+rand()*.63);
      dot(ink,x+t*dx,y-t*dy+t*t*252,size,a,color);
      if(i%7===0) spray.push({x,y,dx,dy,t,size,color,a});
    }
    for (let i=0;i<5400;i++) {
      const x=rand()*900, size=.5+pow(rand(),4)*1.9;
      const y=347 + 12*sin(2.2+x/79)+10*cos(x/56)+scatter()*(20+12*rand());
      dot(ink,x,y,size,rand()*.56*clamp(x/250),1+Math.floor(rand()*4));
    }
    paint();
  }

  let paused = reduced.matches, visible = false, request = 0, elapsed = 0, last = 0;
  function paint() {
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0,0,width,height);
    ctx.globalAlpha=1;
    ctx.drawImage(background,0,0);
    ctx.setTransform(width/900,0,0,height/410,0,0);
    for(const p of spray) {
      const t=(p.t+elapsed*(.0002+p.size*.00006))%1;
      dot(ctx,p.x+t*p.dx,p.y-t*p.dy+t*t*252,p.size*1.22,p.a*sin(t*PI),p.color);
    }
  }
  function tick(now) {
    if(now-last>=1000/25){
      elapsed += Math.min(80,now-last);
      last=now;
      paint();
    }
    request=requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(request);
    const label=paused?'Увімкнути рух хвилі':'Призупинити рух хвилі';
    button.setAttribute('aria-label',label);
    button.title=label;
    button.querySelector('use').setAttribute('href',paused?'#i-run':'#i-pause');
    if(visible && !paused && !document.hidden) request=requestAnimationFrame(tick);
  }
  button.addEventListener('click',()=>{paused=!paused; sync()});
  reduced.addEventListener('change',()=>{paused=reduced.matches; sync()});
  document.addEventListener('visibilitychange',sync);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting; sync()}).observe(canvas);
  new ResizeObserver(draw).observe(canvas);
  new MutationObserver(draw).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  sync();
})();
