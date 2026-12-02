/* Project the poster's three strips of source photographs onto one curved screen. */
(() => {
  'use strict';
  const pageWidth = 1360.838;
  const screenHeight = 220;
  const x = [2.06,116.13,214.72,300.89,378.39,449.71,517.91,583.13,648.35,713.57,778.79,844.01,912.21,983.53,1061.03,1147.20,1245.79,1359.83];
  const symmetric = (edge, middle) => [...edge, ...middle, ...edge.slice().reverse()];
  const boundary = [
    symmetric([1,18.97,30.76,38.19,43.15,46.27,47.52], [48.13,48.43,48.43,48.13]),
    symmetric([64.86,72.91,78.50,81.62,84.08,85.33,85.95], [86.17,86.29,86.29,86.17]),
    symmetric([142.96,138.65,135.53,133.69,132.44,131.82,131.20], [131.04,130.94,130.94,131.04]),
    symmetric([218.62,204.33,195.03,188.82,185.11,182.62,181.40], [181.0,180.81,180.81,181.0])
  ];
  const numTiles = x.length - 1;
  const initialized = new WeakSet();
  const lerp = (a,b,t) => a+(b-a)*t;

  function mountHeroFigure(host) {
    const figure = host.matches('.overview-figure') ? host : host.querySelector('.overview-figure');
    if (!figure || initialized.has(figure)) return;
    initialized.add(figure);
    const screen = figure.querySelector('.overview-figure__screen');
    const canvas = screen.querySelector('canvas');
    const still = screen.querySelector('img');
    const ctx = canvas.getContext('2d', {alpha:false});
    if (!ctx) return;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    let pendingImage = false, film = null, paths = [], slices = [];
    let tileWidth = 0, rowHeight = 0, filmWidth = 0;
    let offset = 0, raf = 0, lastPaint = null, inView = true;

    function measure() {
      const bounds = screen.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.round(bounds.width*scale), height = Math.round(bounds.height*scale);
      if (width === canvas.width && height === canvas.height && paths.length) return;
      canvas.width = width; canvas.height = height;
      const sx = width/pageWidth, sy = height/screenHeight;
      paths = [];
      for (let row=0; row<3; row++) {
        const path = new Path2D();
        for (let j=0; j<x.length; j++) {
          const y=(boundary[row][j]+.31)*sy;
          if (j === 0) path.moveTo(x[j]*sx,y);
          else path.lineTo(x[j]*sx,y);
        }
        for (let j=x.length-1; j>=0; j--) path.lineTo(x[j]*sx,(boundary[row+1][j]-.31)*sy);
        path.closePath(); paths.push(path);
      }
      slices = [];
      for (let j=0; j<numTiles; j++) {
        const w=(x[j+1]-x[j])*sx;
        const subdivisions = Math.max(2, Math.ceil(w/Math.max(4, width/280)));
        for (let k=0; k<subdivisions; k++) {
          const start=k/subdivisions, end=(k+1)/subdivisions, mid=(start+end)/2;
          const edges=boundary.map(line => lerp(line[j],line[j+1],mid)*sy);
          slices.push({x:lerp(x[j],x[j+1],start)*sx, w:w/subdivisions, u:j+start, span:end-start, edges});
        }
      }
      if (film && !reduce.matches) paint();
    }
    function paint() {
      if (!film || !slices.length) return;
      ctx.fillStyle='#fff'; ctx.fillRect(0,0,canvas.width,canvas.height);
      for (let row=0; row<3; row++) {
        ctx.save(); ctx.clip(paths[row]);
        for (const strip of slices) {
          // Adjacent strips share a subpixel edge, avoiding raster cracks on Retina screens.
          const extra = .26;
          const sw = strip.span*tileWidth;
          const dx = strip.w+extra;
          const sy = row*rowHeight;
          ctx.drawImage(film, offset+strip.u*tileWidth, sy, sw*(dx/strip.w), rowHeight,
            strip.x, strip.edges[row]-1, dx, strip.edges[row+1]-strip.edges[row]+2);
        }
        ctx.restore();
      }
    }
    function frame(now) {
      if (lastPaint === null) lastPaint = now;
      const dt=now-lastPaint;
      if (dt >= 1000/30) {
        offset=(offset+Math.min(dt,100)*tileWidth*.43/1000) % filmWidth;
        lastPaint=now; paint();
      }
      raf=requestAnimationFrame(frame);
    }
    function loadFilm() {
      if (pendingImage || film) return;
      pendingImage=true;
      const image = new Image();
      image.onload=() => {
        // Repeat the original film to sample seamlessly across its last column.
        filmWidth=image.naturalWidth;
        tileWidth=filmWidth/numTiles; rowHeight=image.naturalHeight/3;
        const spool=document.createElement('canvas');
        spool.width=filmWidth*2+2; spool.height=image.naturalHeight;
        const s=spool.getContext('2d');
        if (!s) return;
        s.drawImage(image,0,0); s.drawImage(image,filmWidth,0);
        s.drawImage(image,0,0,2,image.naturalHeight,filmWidth*2,0,2,image.naturalHeight);
        film=spool; measure(); update();
      };
      image.src=new URL('photo-sequences.webp',still.src).href;
    }
    function update() {
      const active=inView && !document.hidden && !reduce.matches;
      if (!active) {
        cancelAnimationFrame(raf); raf=0; lastPaint=null;
        if (reduce.matches) canvas.hidden=true;
        return;
      }
      if (!film) { loadFilm(); return; }
      if (!raf) {
        measure(); paint(); canvas.hidden=false; raf=requestAnimationFrame(frame);
      }
    }
    if ('IntersectionObserver' in window) new IntersectionObserver(entries=>{
      inView=entries[0].isIntersecting; update();
    }).observe(figure);
    if ('ResizeObserver' in window) new ResizeObserver(measure).observe(screen);
    else window.addEventListener('resize',measure,{passive:true});
    if (reduce.addEventListener) reduce.addEventListener('change',update);
    else reduce.addListener(update);
    document.addEventListener('visibilitychange',update);
    measure(); update();
  }
  window.mountHeroFigure=mountHeroFigure;
  document.querySelectorAll('.overview-figure').forEach(mountHeroFigure);
})();
