// Усі мініатюри малюються в координатах 160 × 68. Номер роботи задає
// вихідну фазу, кількість ліній і форму окремих кривих.
function diagram(ctx, key, id) {
  const {sin, cos, PI} = Math;
  const tau = PI * 2;
  const seed = id * 1.618;
  const fract = x => x - Math.floor(x);

  function line(points, opacity = 1, width = 1.6) {
    ctx.globalAlpha = opacity;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(points[0], points[1]);
    for (let n=2; n<points.length; n+=2) ctx.lineTo(points[n], points[n+1]);
    ctx.stroke();
  }

  function dot(x, y, r, opacity = 1) {
    ctx.globalAlpha = opacity;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, tau);
    ctx.fill();
  }

  function ring(x, y, rx, ry, opacity = 1, angle = 0) {
    ctx.globalAlpha = opacity;
    ctx.lineWidth = 1.55;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, angle, 0, tau);
    ctx.stroke();
  }

  function water(t) {
    for (let j=0; j<6; j++) {
      const points = [];
      for (let x=0; x<=160; x+=3) {
        const y = 25 + 5*j + sin(x*.07-t*2.4+j*.38)*8 + 4*cos(.1*x+t*1.6+seed);
        points.push(x, y);
      }
      line(points, .92-.11*j);
      const tip = 2*Math.floor(52*fract(t*.19+j*.27));
      dot(points[tip], points[tip+1], 2.4, .9);
    }
    for (let i=0; i<9; i++) {
      const age = fract(.34*t+i*.379);
      dot(22+i*14+cos(t+i)*4, 26-20*age, 2.3-i%3*.62, .73*sin(age*PI));
    }
  }

  function bubbles(t) {
    for (const [x,y,r] of [[83,33,23],[42,46,10],[120,18,7]]) {
      const a = .64*sin(t+x);
      const h = y+sin(t*1.5+r)*5;
      ring(x, h, r, r);
      for (let j=0; j<3; j++) {
        const minor = r*Math.abs(sin(t+j*PI/3));
        ring(x, h, r, minor, .58, a);
      }
      ring(x, h, r*.42, r, .66, a);
    }
    for (let j=0; j<11; j++) {
      const age = fract(j*.917+t*.28);
      ring(25+j*11+sin(t*2+j)*4, 65-age*60, 2.6, 2.6, .74*sin(age*PI));
    }
  }

  function burst(t) {
    for (let i=0; i<46; i++) {
      const a = i*2.4;
      const phase = fract(t*.72+i*.023);
      const x = 64*cos(a), y = 31*sin(a);
      const d = Math.sqrt(phase);
      const l = d*(.64+.26*sin(i*29));
      line([80+l*x,34+l*y,80+d*x,34+d*y], (1-phase)*.86);
      dot(80+d*x, 34+d*y, i%3 ? 1.8 : 2.9, 1-phase);
    }
    ring(80,34,14+6*sin(t*4),10+3*sin(t*4),.84);
  }

  function fire(t) {
    for (let i=0; i<13; i++) {
      const points = [];
      const height = 26+14*cos(i*.86)+13*sin(t*3+i*.36);
      for (let j=0; j<=20; j++) {
        const u = j/20;
        const x = 80+(i-6)*7*(1-.7*u) + (4+12*u)*sin(6*u-3*t+i*.3);
        points.push(x, 59-height*u-7*u*sin(t+i*.5));
      }
      line(points, .48+.32*cos(i), 1.85);
    }
    for (let i=0; i<28; i++) {
      const age = fract(t*(.32+.24*(i%3))+i*.611);
      dot(77+54*cos(i*11)+10*sin(age*6+i), 63-age*59, 1.1+(i%3)*.73, 1-age);
    }
  }

  function cloth(t) {
    const columns = [];
    for (let i=0; i<=7; i++) {
      const row = [];
      for (let j=0; j<=24; j++) {
        const x = 10+j*5.55 + i*1.6 + 4*sin(t+j*.28+i*.6);
        const y = 16+5.2*i + 11*sin(j*.32+i*.35-t*1.7) + 3*cos(seed+j*.55+t);
        row.push(x,y);
        if (!(j%2)) {
          columns[j] ??= [];
          columns[j].push(x,y);
        }
      }
      line(row, .78);
    }
    for (const col of columns) if (col) line(col,.36,1.2);
  }

  function branches(t) {
    // Кожна гілка успадковує нахил стовбура, тонші гнуться сильніше.
    function twig(x, y, a, depth) {
      const angle = a + .12*sin(t*2.1 + depth*.73 + x*.02);
      const l = 4+depth*3;
      const endX = x+l*sin(angle), endY = y-l*cos(angle);
      line([x,y,endX,endY], .5+depth*.11, .8+depth*.46);
      if (!depth) return dot(endX,endY,1.8);
      twig(endX, endY, angle-.58, depth-1);
      twig(endX, endY, angle+.58, depth-1);
    }
    twig(80,63,0,4);
    twig(30,63,-.17,3);
    twig(130,63,.13,3);
  }

  function face(t) {
    // Поворот голови, рух брів, кліпання й усмішка на сітці обличчя.
    const yaw = 7*sin(t*.94);
    const smile = 3.4*cos(t*2);
    const blink = 1-Math.pow(Math.max(0,cos(t*2.1)),120);
    ctx.save();
    ctx.translate(80,34);
    ctx.rotate(.1*sin(t*1.4));
    for (let i=-2; i<=2; i++) {
      const a=10.5*i;
      line([a*.42,-29, a,-19, a*1.04,3, a*.8,17, a*.36+yaw*.6,28, yaw*.68,30],
        Math.abs(i)===2 ? .9 : .28);
    }
    line([-21,-19, -10,-29, 10,-29, 21,-19, yaw,-13,-21,-19, -22,3,yaw,11,22,3,21,-19],.36);
    line([-22,3, yaw-10,16, -16,17, yaw,22,16,17,yaw+10,16,22,3],.37);
    ctx.translate(yaw*.8,0);
    line([0,-7,3,6,-2,7],.7);
    for (const s of [-1,1]) {
      line([s*5,-9, s*10,-12+smile*.4, s*15,-9],.84,2);
      line([s*6,-3, s*10,-3-blink*2, s*14,-3],1,2.2);
      dot(s*10,-2,2*blink);
    }
    line([-9,14-smile,0,16,9,14-smile],1,2.1);
    for (const x of [-1,1]) {
      line([x*22,-4,x*46,-19,x*67,-19],.36);
      dot(x*46,-19,2.4);
    }
    ctx.restore();
  }

  function motion(t) {
    // Ланцюжки суглобів фіксованої довжини. Бліді фази показують траєкторію.
    function limb(x, y, a, b, len, alpha) {
      const jx=x+len*sin(a), jy=y+len*cos(a);
      const endX=jx+len*sin(b), endY=jy+len*cos(b);
      line([x,y,jx,jy,endX,endY],alpha,2);
      dot(jx,jy,2.6,alpha);
      dot(endX,endY,2,alpha);
    }
    for (let i=3; i>=0; i--) {
      const phase = 4.4*t-i*.7;
      const alpha = i ? .43-i*.107 : .98;
      const x = 106-i*20;
      const y = 35+2*cos(phase*2);
      line([x,y,x+5,y-17],alpha,2.4);
      ring(x+7,y-23,4.8,5.2,alpha);
      dot(x,y,3,alpha);
      for (const sign of [-1,1]) {
        const a=.7*sign*sin(phase);
        limb(x,y,a+.44,a-.58-.41*sign*cos(phase),13,alpha);
        limb(x+5,y-16,-a-.48,-a+.91,10.8,alpha);
      }
    }
  }

  function render(t) {
    const y = 28+9*sin(1.64*t);
    line([74,6,42,59,107,59,74,6], .92, 1.9);
    const x = 74-(y-6)*32/53;
    line([4,y+9,x,y,92,35],1,2);
    for (let i=0; i<7; i++) {
      const tip = 12+6*i+sin(t+i*.11)*10;
      const u=fract(t*.65-i*.08);
      line([92,35,157,tip],.9-i*.09);
      dot(92+u*65,35+(tip-35)*u,2.1,sin(u*PI));
    }
    const u=fract(t*.65);
    dot(4+(x-4)*u, y+9-9*u, 3);
  }

  function optics(t) {
    const focus = 108 + 21*sin(t*1.45);
    ring(65,34,12,30);
    ring(65,34,5,30,.4);
    for (let i=-3; i<=3; i++) {
      const v = i*7;
      const end = 34-v*(151-focus)/(focus-65);
      line([5,34+v,65,34+v,focus,34,151,end],.6);
      const x = 5+146*fract(t*.45+i*.11);
      dot(x,x<65 ? 34+v : 34+v*(focus-x)/(focus-65),2.2);
    }
    dot(focus,34,3);
  }

  function lightPaths(t) {
    line([8,6,152,6,152,62,8,62],.35);
    ring(72,44,18,18,.76);
    const x = 63+35*cos(t);
    const y = 31-8*sin(t);
    const paths = [10,6, x,62, x+22,6, 152,y, 106,62, 72,26];
    line(paths,.87);
    for (let i=0; i<10; i+=2) {
      const u = fract(t*.8-i*.13);
      dot(paths[i]+u*(paths[i+2]-paths[i]),paths[i+1]+u*(paths[i+3]-paths[i+1]),2.35);
      dot(paths[i],paths[i+1],2.8,.6);
    }
  }

  function material(t) {
    for (let j=0; j<3; j++) {
      const phase = t*1.7+j*tau/3;
      for (let i=0; i<5; i++) {
        const row = [];
        for (let x=0; x<162; x+=3) {
          const y = 30+i*2.2 + 15*sin(x*.064+phase+i*.1) + 4*cos(t+x*.13+seed);
          row.push(x,y);
        }
        line(row, .48+.33*sin(phase+i*.13),1.4);
      }
    }
  }

  function image(t) {
    const scan = fract(t*.21)*19;
    for (let j=0; j<18; j++) for (let i=0; i<8; i++) {
      const peak = 5+Math.round(3*sin(seed));
      const y = Math.min(4+Math.abs(j-13)*.65,2+Math.abs(j-peak)*.66);
      const sun = (j-13-2*cos(seed))**2+(i-1.6)**2<2;
      const x = 12+j*7.6;
      const lit = Math.max(0,1-Math.abs(scan-j)/3);
      ctx.globalAlpha = Math.min(1,.1+lit*.57+(sun ? .77 : i>=y ? .61-.05*i : 0));
      ctx.fillRect(x,6+i*7.1,5.9,5.8);
    }
    line([11+scan*7.6,3,11+scan*7.6,65],.81,1.8);
  }

  function infra(t) {
    for (let a=0; a<4; a++) {
      const x=20+40*a;
      const y=b=>[34,13+21*b,13+21*b,34][a]+3*sin(t*2+a+b);
      for (let b=0; b<(a===0 || a===3 ? 1 : 3); b++) {
        dot(x,y(b),4);
        if (a===3) continue;
        for (let c=0; c<(a===2 ? 1 : 3); c++) {
          const end = (a===2 ? 34 : 13+21*c)+3*sin(t*2+a+1+c);
          line([x,y(b),x+40,end],.37);
          const u=fract(t*.74+b*.32+c*.16);
          dot(x+40*u, y(b)+(end-y(b))*u, 2, sin(PI*u));
        }
      }
    }
  }

  function math(t) {
    const n = 2+id%3;
    for (let k=0; k<4; k++) {
      const row = [];
      const phase = .72*t+k*.23;
      for (let i=0; i<=120; i++) {
        const a=i*tau/120;
        row.push(80+62*sin(a*n+phase),34+27*sin(a*(n+1)));
      }
      line(row, .87-k*.19,1.42);
      const a=.9*t;
      dot(80+62*sin(a*n+phase),34+27*sin(a*(n+1)),3,.88);
    }
  }

  if ([1,16,19,25,33,51].includes(id)) return bubbles;
  if ([4,34].includes(id)) return burst;
  if ([10,53].includes(id)) return branches;
  if ([8,22,52].includes(id)) return material;
  if ([6,35,83].includes(id)) return image;
  if ([3,30,42,63,66,70].includes(id)) return optics;
  if ([24,27,29,36,37,43,49,50,86].includes(id)) return lightPaths;
  return {water, fire, cloth, face, motion, render, material, image, infra, math}[key];
}

function initScenes(motion) {
  const main = document.querySelector('#main');
  const scale = Math.min(2, devicePixelRatio);
  const redraw = new Map();
  const resize = new ResizeObserver(entries => {
    for (const {target} of entries) redraw.get(target)();
  });
  new MutationObserver(() => {
    for (const refresh of redraw.values()) refresh();
  }).observe(document.documentElement, {attributes:true, attributeFilter:['data-theme']});

  // Не виділяємо буфер до першої появи. Розділ рухається безперервно,
  // картка після імпульсу сповільнюється і переходить у стан спокою.
  function illustration(canvas, key, id, engaged) {
    let elapsed = id*.73, pulse = 0, dirty = true;
    let ctx, draw;
    const wake = motion.watch(canvas, {
      enter() { pulse = 1; },
      draw(dt) {
        if (dirty) {
          const w = Math.round(canvas.clientWidth*scale);
          const h = Math.round(canvas.clientHeight*scale);
          if (!w || !h) return false;
          canvas.width = w;
          canvas.height = h;
          ctx = canvas.getContext('2d');
          if (!ctx) return false;
          const zoom = Math.min(w/160,h/68);
          ctx.setTransform(zoom,0,0,zoom,(w-160*zoom)/2,(h-68*zoom)/2);
          ctx.lineCap = ctx.lineJoin = 'round';
          ctx.fillStyle = ctx.strokeStyle = getComputedStyle(canvas).color;
          draw = diagram(ctx,key,id);
          dirty = false;
        }
        const playing = !engaged || engaged();
        pulse = Math.max(0,pulse-dt/2300);
        elapsed += dt*.001*(playing ? 1 : pulse*1.7);
        ctx.clearRect(-10,-10,180,88);
        draw(elapsed);
        return playing || pulse > 0;
      }
    });
    redraw.set(canvas, () => { dirty = true; wake(); });
    resize.observe(canvas);
    return () => { pulse = 1; wake(); };
  }

  function makeCanvas(name) {
    const canvas = document.createElement('canvas');
    canvas.className = name;
    canvas.width = canvas.height = 1;
    canvas.setAttribute('aria-hidden', 'true');
    return canvas;
  }

  for (const group of main.children) {
    const art = makeCanvas('trace');
    const head = group.querySelector('h2');
    head.append(art);
    illustration(art,group.id,0);
  }

  // Одна світлова пляма на весь каталог. Координати рахуємо лише
  // в активній картці, позицію змінюємо через transform.
  const glow = document.createElement('span');
  glow.className = 'glow';
  glow.setAttribute('aria-hidden','true');
  const spot = document.createElement('span');
  glow.append(spot);

  for (const paper of main.querySelectorAll('.paper')) {
    const art = makeCanvas('vignette');
    const fallback = paper.querySelector('svg.vignette');
    if (fallback) fallback.replaceWith(art);
    else paper.querySelector('.save').before(art);
    let hovered = false, focused = false, seen = false;
    let x = 0, y = 0, tx = 0, ty = 0, flash = 0;
    const engage = illustration(art,paper.dataset.topic,Number(paper.dataset.id),() => hovered || focused);
    const wake = motion.watch(paper, {
      fps:60,
      enter(rect) {
        if (!seen && rect.top > innerHeight*.58 && !motion.playing(paper)) {
          motion.play(paper, {transform:['translateY(-10px) scale(.992)','none']},420);
        }
        seen = true;
      },
      leave() {
        hovered = focused = false;
        if (glow.parentNode === paper) glow.remove();
      },
      draw(dt) {
        if (glow.parentNode !== paper) return false;
        if (!dt) {
          glow.remove();
          return false;
        }
        const f = 1-Math.exp(-dt/58);
        x += (tx-x)*f;
        y += (ty-y)*f;
        if (!hovered && !focused) flash = Math.max(0,flash-dt);
        if (!flash) {
          glow.remove();
          return false;
        }
        spot.style.transform = 'translate3d('+x+'px,'+y+'px,0)';
        glow.style.opacity = Math.min(flash/310, 1);
        return (!hovered && !focused) || Math.abs(x-tx)+Math.abs(y-ty) > .4;
      }
    });
    function highlight(event) {
      if (!motion.enabled()) return;
      const box = paper.getBoundingClientRect();
      tx = event ? event.clientX-box.left : box.width*.72;
      ty = event ? event.clientY-box.top : 16;
      if (glow.parentNode !== paper) {
        paper.append(glow);
        glow.style.opacity = 0;
        x=tx;
        y=ty;
      }
      flash = event?.pointerType === 'touch' ? 640 : 310;
      wake();
    }

    paper.addEventListener('pointerenter', e => {
      if (e.pointerType === 'touch' || !motion.enabled()) return;
      hovered = true;
      engage();
      highlight(e);
    });
    paper.addEventListener('pointermove', e => {
      if (hovered) highlight(e);
    }, {passive:true});
    paper.addEventListener('pointerleave', () => { hovered = false; wake(); });
    paper.addEventListener('pointerdown', e => {
      if (!motion.enabled()) return;
      engage();
      highlight(e);
    }, {passive:true});
    paper.addEventListener('focusin', e => {
      if (!e.target.matches(':focus-visible') || !motion.enabled()) return;
      focused = true;
      engage();
      highlight();
    });
    paper.addEventListener('focusout', () => { focused = false; wake(); });
  }
}
