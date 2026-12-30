// Шар WebGL: камера + ефекти, яким потрібні пікселі. Памʼять останніх секунд лежить у TEXTURE_2D_ARRAY.
export const SHARIV = 48, KROK = 80; // мс між кадрами памʼяті → 3,8 с
const VS = `#version 300 es
in vec2 a; out vec2 s; void main(){ s=vec2(a.x*.5+.5,.5-a.y*.5); gl_Position=vec4(a,0,1); }`;
const VID = `
uniform sampler2D V; uniform vec4 crop; uniform float mir;
vec2 vu(vec2 s){ if(mir>.5) s.x=1.-s.x; return crop.xy+s*crop.zw; }
vec3 cam(vec2 s){ return texture(V,vu(clamp(s,0.,1.))).rgb; }`;
const FC = `#version 300 es
precision highp float; in vec2 s; out vec4 o;${VID}
void main(){ o=vec4(cam(s),1); }`;
const FS = `#version 300 es
precision highp float; precision highp sampler2DArray; in vec2 s; out vec4 o;${VID}
uniform sampler2DArray H; uniform vec2 R; uniform float T,dim,head,cnt,delay,winA,lenR; uniform int mode,styl; uniform vec2 Q[4]; uniform vec2 lenC; uniform vec4 hands; uniform float hn;
float lum(vec3 c){ return dot(c,vec3(.299,.587,.114)); }
float L(vec2 p){ return lum(cam(p)); }
vec3 past(vec2 p,float d){ // d: скільки кадрів памʼяті тому, 0 = зараз
  d=clamp(d,0.,max(cnt-1.,0.)); float a=floor(d),f=d-a; vec2 q=vec2(p.x,p.y);
  vec3 A=texture(H,vec3(q,mod(head-a+${SHARIV}.,${SHARIV}.))).rgb, B=texture(H,vec3(q,mod(head-min(a+1.,max(cnt-1.,0.))+${SHARIV}.,${SHARIV}.))).rgb; return mix(A,B,f); }
float edge(vec2 p,float k){ vec2 e=k/R; float a=L(p+vec2(-e.x,-e.y)),b=L(p+vec2(0,-e.y)),c=L(p+vec2(e.x,-e.y)),d=L(p+vec2(-e.x,0)),f=L(p+vec2(e.x,0)),g=L(p+vec2(-e.x,e.y)),h=L(p+vec2(0,e.y)),i=L(p+e);
  return length(vec2(c+2.*f+i-a-2.*d-g,g+2.*h+i-a-2.*b-c)); }
vec3 hsv(vec3 c){ vec3 p=abs(fract(c.xxx+vec3(1.,2./3.,1./3.))*6.-3.); return c.z*mix(vec3(1),clamp(p-1.,0.,1.),c.y); }
vec3 style(vec2 p){ vec2 px=p*R; float u=min(R.x,R.y)/720.; float g=L(p);
  if(styl==0){ float e=smoothstep(.12,.4,edge(p,1.6*u)); vec3 b=vec3(.07,.2,.62)+smoothstep(.35,.75,g)*vec3(.1,.14,.16); vec2 q=mod(px,36.*u); b+=step(min(q.x,q.y),1.2*u)*.12; return mix(b,vec3(.96,.98,1.),e); } // креслення
  if(styl==1){ vec3 c=cam(p); float l=lum(c); c=mix(vec3(l),c,2.1); c=floor(c*4.+.5)/4.; vec2 q=mod(px,9.*u)-4.5*u; if(g<.42) c=mix(c,vec3(.93,.16,.42),step(length(q),(.46-g)*9.*u)); return mix(c+.05,vec3(.06,.05,.09),smoothstep(.25,.5,edge(p,1.8*u))); } // комікс
  if(styl==2){ float k=20.*u; vec2 c=(floor(px/k)+.5)*k; vec3 v=cam(c/R); v=floor(clamp((v-.5)*1.4+.56,0.,1.)*5.+.5)/5.; vec2 q=abs(px-c)/k; return v*(1.-.45*step(.44,max(q.x,q.y))); } // пікселі
  if(styl==3){ float t=1.-g; return clamp(vec3(smoothstep(.15,.6,t),smoothstep(.45,.95,t)*.95,.45*sin(t*6.)+.35*(1.-t)+smoothstep(.9,1.,t)),0.,1.); } // тепло
  if(styl==4){ vec2 b=9.*u/R; float a=(L(p+b)+L(p-b)+L(p+vec2(b.x,-b.y))+L(p+vec2(-b.x,b.y)))*.25; float d=clamp(g/(a+.02),0.,1.); d=smoothstep(.55,1.,d); float h=step(mod(px.x+px.y,8.*u),2.4*u)*step(g,.34)+step(mod(px.x-px.y,8.*u),2.*u)*step(g,.18); d*=1.-.55*min(h,1.); return d*vec3(.99,.97,.92)+vec3(.02,.02,.05); } // олівець
  float z=floor(g*7.+T*.0); vec3 c=hsv(vec3(fract(z*.29+.58),.72,.45+.55*fract(z*.37+.4))); return mix(c,vec3(.75,1.,.45),smoothstep(.25,.5,edge(p,1.8*u))); } // кислота
float quad(vec2 p){ bool in_=false; float d=1e9; for(int i=0,j=3;i<4;j=i++){ vec2 a=Q[i],b=Q[j]; vec2 e=b-a,w=p-a; vec2 t=w-e*clamp(dot(w,e)/max(dot(e,e),1.),0.,1.); d=min(d,dot(t,t)); if((a.y>p.y)!=(b.y>p.y)&&p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x) in_=!in_; } return in_?-sqrt(d):sqrt(d); }
void main(){ vec3 c; vec2 p=s*R;
  if(mode==2){ c=delay<.02?cam(s):past(s,delay); }
  else if(mode==4&&lenR>1.){ vec2 d=p-lenC; float r=length(d)/lenR;
    if(r<1.){ float z=sqrt(1.-r*r); float k=mix(.42,1.75,pow(r,3.)); vec2 e=d*k; float ch=.035*r*r; 
      c=vec3(cam((lenC+e*(1.-ch))/R).r,cam((lenC+e)/R).g,cam((lenC+e*(1.+ch))/R).b);
      vec2 n=d/lenR; float f=pow(1.-z,2.6); c=c*(1.-.35*smoothstep(.75,1.,r))+f*vec3(.55,.75,1.)*.55; 
      c+=smoothstep(.2,.02,length(n-vec2(-.42,-.52)))*.75+smoothstep(.93,.97,r)*smoothstep(1.,.98,r)*.8*smoothstep(-.2,1.,dot(normalize(n+1e-4),vec2(.6,.8))); }
    else { c=cam(s)*(1.-.32*smoothstep(1.35,1.,r)*step(0.,d.y+lenR*.4)); } }
  else if(mode==5){ float d; float m=min(R.x,R.y); if(hn<.5) d=s.y*1.0; else { d=length(p-hands.xy)/m; if(hn>1.5) d=min(d,length(p-hands.zw)/m); d=max(0.,d-.1); } float k=d*30.; c=k<1.?mix(cam(s),past(s,1.),k):past(s,k); 
    float w=fract(k*.25); c+=vec3(.35,.6,1.)*smoothstep(.06,.0,abs(w-.5))*.16*step(.5,hn); }
  else c=cam(s);
  if(mode==1&&winA>0.){ float d=quad(p),u=min(R.x,R.y)/720.; c*=1.-.3*winA; c=mix(c,style(s),smoothstep(.8,-.8,d)*winA); c=mix(c,vec3(1),smoothstep(2.6*u,1.4*u,abs(d))*winA); }
  o=vec4(c*(1.-dim),1); }`;

export class Kartynka {
  constructor() {
    const c = this.c = document.createElement('canvas'), g = this.g = c.getContext('webgl2', { alpha: false, antialias: false, desynchronized: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    if (!g) throw new Error('webgl2');
    const mk = f => { const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, f]]) { const h = g.createShader(t); g.shaderSource(h, s); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(h)); g.attachShader(p, h); } g.bindAttribLocation(p, 0, 'a'); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p)); const u = {}; for (let i = 0; i < g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i++) { const n = g.getActiveUniform(p, i).name.replace('[0]', ''); u[n] = g.getUniformLocation(p, n); } return { p, u }; };
    this.copy = mk(FC); this.main = mk(FS);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    this.v = g.createTexture(); this.par(g.TEXTURE_2D, this.v); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 1, 1, 0, g.RGBA, g.UNSIGNED_BYTE, null); this.fb = g.createFramebuffer(); this.head = 0; this.cnt = 0; this.hT = 0; this.mir = 1;
  }
  par(t, x) { const g = this.g; g.bindTexture(t, x); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(t, k, v); }
  rozmir(W, H) {
    const g = this.g; this.c.width = W; this.c.height = H; const k = 720 / Math.max(W, H); this.hw = Math.round(W * k); this.hh = Math.round(H * k);
    if (this.h) g.deleteTexture(this.h); this.h = g.createTexture(); this.par(g.TEXTURE_2D_ARRAY, this.h); g.texStorage3D(g.TEXTURE_2D_ARRAY, 1, g.RGBA8, this.hw, this.hh, SHARIV); this.cnt = 0;
  }
  // відео на весь екран із обрізкою країв
  obriz(vw, vh) { const a = this.c.width / this.c.height, b = vw / vh; const w = Math.min(1, a / b), h = Math.min(1, b / a); this.crop = [(1 - w) / 2, (1 - h) / 2, w, h]; }
  naEkran(x, y) { const [a, b, w, h] = this.crop; let u = (x - a) / w; if (this.mir) u = 1 - u; return [u * this.c.width, (y - b) / h * this.c.height]; }
  bind(P) { const g = this.g; g.useProgram(P.p); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, this.v); g.uniform1i(P.u.V, 0); g.uniform4fv(P.u.crop, this.crop); g.uniform1f(P.u.mir, this.mir); }
  kadr(video, t, pamyat) {
    const g = this.g; g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, this.v); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, video);
    if (!pamyat || t - this.hT < KROK - 8) return; this.hT = t; this.head = (this.head + 1) % SHARIV; this.cnt = Math.min(SHARIV, this.cnt + 1);
    g.bindFramebuffer(g.FRAMEBUFFER, this.fb); g.framebufferTextureLayer(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, this.h, 0, this.head); g.viewport(0, 0, this.hw, this.hh); this.bindFlip(); g.drawArrays(g.TRIANGLES, 0, 3); g.bindFramebuffer(g.FRAMEBUFFER, null);
  }
  bindFlip() { // у памʼяті рядок 0 = верх екрана
    const [a, b, w, h] = this.crop; this.bind(this.copy); this.g.uniform4f(this.copy.u.crop, a, b + h, w, -h);
  }
  maliuy(f) {
    const g = this.g, P = this.main, u = P.u; this.bind(P); g.viewport(0, 0, this.c.width, this.c.height); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D_ARRAY, this.h); g.uniform1i(u.H, 1);
    g.uniform2f(u.R, this.c.width, this.c.height); g.uniform1f(u.head, this.head); g.uniform1f(u.cnt, this.cnt); g.uniform1i(u.mode, f.mode || 0); g.uniform1i(u.styl, f.styl || 0);
    for (const k of ['dim', 'delay', 'winA', 'lenR', 'hn', 'T']) u[k] && g.uniform1f(u[k], f[k] || 0);
    g.uniform2fv(u.Q, f.Q || [0, 0, 0, 0, 0, 0, 0, 0]); g.uniform2fv(u.lenC, f.lenC || [0, 0]); g.uniform4fv(u.hands, f.hands || [0, 0, 0, 0]); g.drawArrays(g.TRIANGLES, 0, 3);
  }
}
