"use strict";

// All geometry lives in the unit disk.  A view is T_p after a rotation,
// where T_p(z) = (z+p)/(1+conj(p)z).
function mountDisk(figure, introduction=true, savedView=null) {
  const canvas = figure.querySelector("canvas");
  const context = canvas.getContext("2d");
  const reset = figure.querySelector("button");
  const marker = figure.querySelector(".probe");
  const tau = Math.PI*2;
  const start = {x: .105, y: -.13, angle: -.99};
  let view = savedView ?? start, frame = 0, drag = null, tween = null;
  let radius = 0;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const negative = p => ({x:-p.x,y:-p.y});
  function shift(z,p) {
    const re = 1+p.x*z.x+p.y*z.y, im = p.x*z.y-p.y*z.x;
    const d = re*re+im*im;
    return {x:((z.x+p.x)*re+(z.y+p.y)*im)/d,
            y:((z.y+p.y)*re-(z.x+p.x)*im)/d};
  }
  function constrain(p, limit) {
    const factor = Math.min(1,limit/Math.hypot(p.x,p.y));
    return {x:p.x*factor,y:p.y*factor};
  }
  function translate(v,p) {
    const center = shift(v,p);
    const turn = Math.atan2(p.x*v.y-p.y*v.x,1+p.x*v.x+p.y*v.y);
    return {...center,angle:v.angle-2*turn};
  }

  function bounded(v) {
    return {...constrain(v,.989),angle:v.angle};
  }

  // Geodesic arcs have their circle orthogonal to the rim.
  function edge(a,b) {
    const det = a.x*b.y-b.x*a.y;
    if (Math.abs(det)<1e-7) {
      context.lineTo(b.x,b.y);
      return;
    }
    const m = (1+a.x*a.x+a.y*a.y)/2, n = (1+b.x*b.x+b.y*b.y)/2;
    const x = (m*b.y-n*a.y)/det, y = (n*a.x-m*b.x)/det;
    const r = Math.hypot(x-a.x,y-a.y);
    const from = Math.atan2(a.y-y,a.x-x), to = Math.atan2(b.y-y,b.x-x);
    if (r>60) context.lineTo(b.x,b.y);
    else context.arc(x,y,r,from,to,Math.sin(to-from)<0);
  }

  const paints = ["#ce704b","#dca15e","#839b91","#343e3e","#c7c7ad"];
  const dist2 = (a,b) => (a.x-b.x)**2+(a.y-b.y)**2;
  // The incenter is the normalized sum of the three lightlike lifts.
  function triangle(a,b,c,level) {
    const u=dist2(b,c), v=dist2(a,c), w=dist2(a,b);
    const x=u*a.x+v*b.x+w*c.x, y=u*a.y+v*b.y+w*c.y;
    const norm=u+v+w+Math.sqrt(3*u*v*w);
    const center={x:x/norm,y:y/norm};
    const points=[a,b,c];
    const size=(1-Math.hypot(center.x,center.y))*radius;
    if (size<.4) return;
    const feet=points.map(point=>{
      const local=shift(point,negative(center));
      const k=Math.sqrt(3)-2;
      return shift({x:k*local.x,y:k*local.y},center);
    });
    for (let j=0;j<3;j++) {
      const corner=points[j], foot=feet[(j+2)%3], other=feet[(j+1)%3];
      context.beginPath();
      context.moveTo(corner.x,corner.y);
      edge(corner,foot);
      edge(foot,center);
      edge(center,corner);
      context.fillStyle=paints[(level*3+j*2)%paints.length];
      context.fill();
      if (size>3) {
        context.strokeStyle="rgba(49,46,37,.72)";
        context.lineWidth=.73/radius;
        context.stroke();
        context.beginPath();
        context.moveTo(corner.x,corner.y);
        edge(corner,other);
        context.stroke();
      }
    }
  }

  function draw() {
    const d=canvas.width/2;
    context.setTransform(d,0,0,d,d,d);
    context.clearRect(-1,-1,2,2);
    context.beginPath();
    context.arc(0,0,1,0,tau);
    context.fillStyle="#f1e6cc";
    context.fill();
    const cos=Math.cos(view.angle), sin=Math.sin(view.angle);
    // Cayley map centered at (1+i sqrt(3))/2. Farey neighbors p/q and r/s
    // determine the next ideal vertex by their mediant (p+r)/(q+s).
    function cusp(p,q) {
      const a=p-q/2, b=q*Math.sqrt(3)/2, den=a*a+b*b;
      const x=(a*a-b*b)/den, y=-2*a*b/den;
      return shift({x:cos*x-sin*y,y:sin*x+cos*y},view);
    }
    function subdivide(p,q,r,s,a,b,level) {
      if (level>200 || dist2(a,b)*radius*radius<20) return;
      const mid=cusp(p+r,q+s);
      triangle(a,mid,b,level);
      subdivide(p,q,p+r,q+s,a,mid,level+1);
      subdivide(p+r,q+s,r,s,mid,b,level+1);
    }
    const zero=cusp(0,1), one=cusp(1,1), infinity=cusp(1,0);
    triangle(zero,one,infinity,0);
    subdivide(0,1,1,1,zero,one,1);
    subdivide(1,1,1,0,one,infinity,1);
    subdivide(-1,0,0,1,infinity,zero,1);
    context.beginPath();
    context.arc(0,0,1-.7/radius,0,tau);
    context.strokeStyle="#37362f";
    context.lineWidth=1.4/radius;
    context.stroke();
  }

  function indicate(position) {
    marker.style.left=((position.x+1)*50)+"%";
    marker.style.top=((position.y+1)*50)+"%";
    marker.hidden=false;
  }
  function paint(time) {
    frame=0;
    if (tween) {
      const progress = (time-tween.began)/tween.duration;
      const t = motion.matches ? 1 : Math.min(1,Math.max(0,progress));
      const f = 1-(1-t)**3;
      const {from,delta}=tween;
      if (tween.release) {
        // Continue the very same drag, with derivative f'(0) = 3/duration.
        const pos=constrain({x:tween.release.x+f*delta.x,y:tween.release.y+f*delta.y},.96);
        view=bounded(translate(from,pos));
      } else {
        // Interpolate hyperbolic distance along the selected diameter.
        const length = Math.hypot(delta.x,delta.y);
        const k = length ? Math.tanh(f*Math.atanh(length))/length : 0;
        const step = {x:delta.x*k,y:delta.y*k};
        view = bounded(translate(from,step));
        if (tween.tracking) indicate(shift(negative(delta),step));
        if (tween.restoring) {
          view.angle += tween.spin*f;
          if (t===1) view=start;
        }
      }
      if (t===1) {
        tween=null;
        marker.hidden=true;
      }
      else queue();
    }
    draw();
  }
  function queue() {
    if (!frame) frame=requestAnimationFrame(paint);
  }
  function glide(delta,duration=600) {
    marker.hidden=true;
    tween={from:view,delta,duration,began:performance.now()};
    queue();
  }
  function restore() {
    // Solve T_delta(view)=start and undo the accumulated rotation.
    const d = 1-(start.x*start.x+start.y*start.y)*(view.x*view.x+view.y*view.y);
    const x = start.x-view.x, y = start.y-view.y;
    const real=start.x*view.x-start.y*view.y, imag=start.x*view.y+start.y*view.x;
    const delta={x:((1+real)*x+imag*y)/d, y:((1-real)*y+imag*x)/d};
    glide(delta,650);
    tween.restoring=true;
    const angle=start.angle-translate(view,delta).angle;
    tween.spin=Math.atan2(Math.sin(angle),Math.cos(angle));
  }
  function point(event) {
    const rect=canvas.getBoundingClientRect();
    return constrain({x:(event.clientX-rect.left)/radius-1,y:(event.clientY-rect.top)/radius-1},.94);
  }
  canvas.addEventListener("pointerdown",event=>{
    if (!event.isPrimary || event.button!==0 || drag) return;
    canvas.setPointerCapture(event.pointerId);
    tween=null;
    const origin=point(event);
    drag={id:event.pointerId,point:origin,view,moved:false,last:origin,
          time:event.timeStamp,velocity:{x:0,y:0}};
    indicate(drag.point);
    canvas.classList.add("held");
  });
  canvas.addEventListener("pointermove",event=>{
    if (drag?.id!==event.pointerId) return;
    const pos=point(event);
    if (!drag.moved && dist2(pos,drag.point)*radius*radius<9) return;
    // Estimate release velocity from recent samples, discarding a pause.
    const dt=Math.max(4,event.timeStamp-drag.time);
    const weight=1-Math.exp(-dt/28);
    for (const axis of ["x","y"]) {
      const speed=(pos[axis]-drag.last[axis])/dt;
      drag.velocity[axis]+=weight*(speed-drag.velocity[axis]);
    }
    drag.last=pos;
    drag.time=event.timeStamp;
    drag.moved=true;
    indicate(pos);
    view=bounded(translate(translate(drag.view,negative(drag.point)),pos));
    queue();
  });
  function finish(event) {
    if (event.pointerId!==drag?.id) return;
    marker.hidden=true;
    if (!drag.moved && event.type==="pointerup") {
      glide(negative(drag.point));
      tween.tracking=true;
    } else if (drag.moved && event.type==="pointerup" && !motion.matches) {
      const decay=Math.exp(-(event.timeStamp-drag.time)/34);
      const coast=constrain({x:drag.velocity.x*decay*85,y:drag.velocity.y*decay*85},.19);
      if (Math.hypot(coast.x,coast.y)>.008) {
        glide(coast,255);
        tween.release=drag.last;
        tween.from=translate(drag.view,negative(drag.point));
      }
    }
    drag=null;
    canvas.classList.remove("held");
  }
  for (const type of ["pointerup","lostpointercapture","pointercancel"]) canvas.addEventListener(type,finish);
  reset.addEventListener("click",restore);
  canvas.addEventListener("keydown",event=>{
    const shifts={ArrowLeft:[-.14,0],ArrowRight:[.14,0],ArrowUp:[0,-.14],ArrowDown:[0,.14]};
    if (event.key==="Home") restore();
    else if (Object.hasOwn(shifts,event.key)) {
      const [x,y]=shifts[event.key];
      glide({x,y},240);
    } else return;
    event.preventDefault();
  });
  function resize() {
    radius=canvas.getBoundingClientRect().width/2;
    if (!radius) return;
    const size=Math.round(2*radius*Math.min(2.5,devicePixelRatio));
    if (canvas.width!==size) canvas.width=canvas.height=size;
    draw();
  }
  if (introduction && !motion.matches) {
    view={x:-.13,y:.1,angle:start.angle-.14};
    restore();
    tween.duration=850;
  }
  const observer=new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  return ()=>{
    observer.disconnect();
    cancelAnimationFrame(frame);
    return view;
  };
}
