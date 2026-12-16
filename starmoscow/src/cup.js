import { makeSticker, labelShadow } from './sticker.js';
import { recipe } from './experience.js';
import * as T from 'three';
import { u, add, lathe, shader, inkTexture, TAU, PI, rand, sin, cos, mix, s } from './core.js';

const dissolve = `
uniform float split;
void separate() {
 if(split<=0.) return;
 float f=noise(P.xy*8.+P.z*5.)*.18+hash(floor(P.xy*65.))*.10;
 if(split*1.35>(P.y+1.47)*.33+f) discard;
}`;

// Reflection of the long strip lights in the foil follows the curved paper.
const gloss = `
float band(float x, float center, float width){
 float d=(x-center)/width;
 return exp(-d*d);
}
vec3 copper(vec3 n, float h, float fiber){
 float x = n.x + h*.18 - n.y*.22;
 float sheen=.31+.28*sat(dot(n,key))+.35*band(x,-.38,.29)
            +.25*band(x,.51,.22)+.38*band(x,-.195,.089)
            +.24*band(x,.89,.075)-.15*band(x,.16,.12);
 vec3 foil=mix(vec3(.49,.232,.098),vec3(1.,.817,.574),sat(sheen));
 foil+=vec3(.09,.16,.21)*smoothstep(.76,1.1,sheen);
 return foil+fiber*.043;
}
`;
const paper =
  dissolve +
  labelShadow +
  gloss +
  `
uniform sampler2D ink;
uniform float cover,printOffset,compact,grasp;
uniform vec3 flavor;
uniform float oat;

void main(){
 separate();
 vec3 n=normalize(N);
 float h=P.y;
 float t=atan(P.x,P.z);
 float grain=hash(gl_FragCoord.xy)-.5;
 float fiber=noise(vec2(t*118., h*108.))-.5;
 float rim=pow(1.-sat(n.z),2.6);
 float left=sat(-n.x),right=sat(n.x);
 float shade=sat(dot(n,key));
 // Matte dark roast stock, a broad side light and a warm bounce below.
 vec3 paper=vec3(.053,.033,.028)+vec3(.19,.109,.065)*pow(shade,1.68);
 paper+=vec3(.14,.099,.071)*band(n.x-.045*h,-.61,.337)*sat(n.z);
 paper+=vec3(.045,.018,.009)*band(h,-1.26,.9);
 paper+=vec3(.12,.054,.021)*right*right;
 paper+=mix(vec3(.45,.257,.107),vec3(.87,.64,.41),left)*rim;
 paper+=vec3(.235,.146,.069)*band(n.x,.966,.047);
 float seam=abs(atan(P.x,P.z)-2.94);
 paper*=1.-.33*exp(-seam*104.);
 float lip=.35*exp(-abs(h-1.10)*28.)+.72*cover*exp(-abs(h-.995)*7.);
 paper*=1.-lip;
 paper*=.62+.38*smoothstep(-1.45,-1.34,h);
 paper+=vec3(.058,.034,.023)*fiber+grain*.021;
 vec2 p=vec2(t/2.04+.5,(h+.13-printOffset)/1.9+.5);
 // Scale the star down to make room while keeping the wordmark fixed.
 if(p.y>.30){
   p=(p-vec2(.5,.618-.136*compact))/(1.-.4*compact)+vec2(.5,.618);
   p.y=max(.30,p.y);
 }
 float print=texture2D(ink,clamp(p,0.,1.)).r*(1.-smoothstep(1.0,1.015,abs(t)));
 vec3 gold=copper(n,h,grain+fiber);
 paper+=vec3(.11,.054,.03)*oat*sat(.5+shade*.5);
 float ribbon=1.-smoothstep(.028,.04,abs(h+1.162+.046*cos(3.*t)));
 paper=mix(paper,flavor.rgb*(.54+.62*shade),ribbon*.94*step(.0001,flavor.r));

 float hem=1.-smoothstep(.006,.011,abs(h+1.328));
 vec3 col=mix(paper,gold,max(print,hem*.74));
 if(contact>0.)col*=1.-shadowOnCup(t,h);
 if(grasp>0.){
   float tips=band(h,.10,.245)+band(h,-.41,.23)+band(h,-.9,.23)+band(h,-1.23,.16);
   col*=1.-grasp*min(.65,.55*band(t,-1.11,.38)*tips+.45*band(t,1.21,.34)*band(h,.15,.57));
 }
 if(h>1.076)col=mix(vec3(.33,.19,.1),vec3(.93,.738,.5),.72*shade+.28*rim);
 if(!gl_FrontFacing) col=vec3(.13,.058,.031)+vec3(.30,.16,.074)*smoothstep(.72,1.15,h);
 gl_FragColor=vec4(col,1.);
}`;
const plastic =
  dissolve +
  gloss +
  `
void main(){
 separate();
 vec3 n=normalize(N);
 float l=sat(dot(n,key));
 float grain=hash(gl_FragCoord.xy)-.5;
 float rim=pow(1.-sat(n.z),2.65);
 vec3 c=vec3(.042,.029,.026)+vec3(.106,.092,.084)*l;
 c+=vec3(.062,.041,.018)*abs(n.x);
 c+=vec3(.25,.155,.095)*rim;
 c+=vec3(1.,.845,.679)*(spec(n,key,82.)*.38+spec(n,normalize(vec3(-.96,.14,-.16)),30.)*.28);
 c+=vec3(1.,.609,.299)*spec(n,normalize(vec3(.86,.64,-.48)),70.)*.52;
 c+=vec3(.21,.173,.147)*band(n.x,-.42,.105)*sat(n.z);
 c+=vec3(.24,.126,.062)*band(n.x,.88,.065);
 c*=.64+.36*smoothstep(.988,1.13,P.y);
 c*=1.-.47*exp(-abs(P.y-1.093)*65.)-.28*exp(-abs(P.y-1.217)*160.);
 if(P.y>1.3&&P.y<1.38)c*=1.-.46*smoothstep(.55,.83,length(P.xz));
 c+=grain*.026;
 float edge=1.-smoothstep(.008,.015,abs(P.y-1.028));
 c=mix(c,copper(n,P.y,grain),edge);
 gl_FragColor=vec4(c,1.);
}`;
const coffee = `
uniform sampler2D latte,crema;
uniform float blend,pour,drink,oat;
uniform vec3 flavor;
void main(){
 vec2 d=P.xz;
 float r=length(d);
 float angle= .08*sin(4.*r-time*2.)*pour+pow(1.0-min(1.,r),2.)*(sin(time*.9)*.34+2.)*pour;
 vec2 q=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*d;
 vec3 base=texture2D(crema,vec2(.5)+vec2(.42,.52)*q).rgb;
 vec3 milk=texture2D(latte,vec2(.5)+q*vec2(.51,-.51)).rgb;
 float darker=step(1.5,drink);
 float light=step(.5,drink)*(1.-darker);
 milk=mix(milk,milk*.41+base*.49,darker*.81);
 milk+=vec3(.078,.132,.125)*light;
 milk=mix(milk,vec3(.91,.67,.39)*milk,step(.45,oat)*(1.-step(.82,oat))*.77);
 milk=mix(milk,vec3(1.,.959,.887),step(.82,oat)*.24);
 float lines=smoothstep(.86,.99,cos(r*41.-atan(q.y,q.x)*2.))*smoothstep(.34,.52,r)*(1.-smoothstep(.81,.87,r));
 milk=mix(milk,flavor*.9,lines*step(.0001,flavor.r)*.88);
 vec3 c=mix(base,milk,blend);
 c+=vec3(.79,.62,.39)*exp(-6.*r)*pour;
 c=mix(c,vec3(1.,.945,.84),pour*(1.-smoothstep(.15,.295+.038*sin(atan(d.y,d.x)*3.+time*3.),r)));
 c*=1.-.48*smoothstep(.895,1.01,r);
 c+=.17*pow(max(0.,cos(43.*r-6.*time)),4.)*max(0.,1.-r)*pour;
 gl_FragColor=vec4(c,1.);
}`;
const streamVertex = `
 varying vec3 N,P;
 varying vec2 V;
 uniform float time;
 void main(){
  float h=uv.y;float y=position.y;
  float r=(.090+.045*h+.052*exp(-y*15.))*(1.+.04*sin(8.*y+time*11.)+.022*cos(13.*y+time*5.));
  float a=position.x;
  vec2 root=vec2(.052*sin(2.6*time+.93*y)*smoothstep(0.,.6,y)+.071*y*y,.035*cos(time+y)*smoothstep(0.,.6,y));
  vec3 p=vec3(sin(a)*r+root.x,y,cos(a)*r+root.y);
  N=normalMatrix*vec3(sin(a),-.146*y*sin(a),cos(a)); P=p;V=uv;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`;
const milk = `
uniform float oat;
 void main(){
  vec3 n=normalize(N);
  float lit=dot(n,key);
  vec3 c=vec3(1.,.932,.82)*(.864+.215*lit);
  c+=vec3(.127,.105,.088)*(spec(n,key,14.)+pow(1.-abs(n.z),3.));
  c*=mix(vec3(1.),vec3(.98,.838,.707),oat*(1.-step(.82,oat)));
  c+=.018*sin(V.x*57.+P.y+time);
  gl_FragColor=vec4(c,1.);
 }`;
export function makeCup(scene, tex, time, renderer, camera) {
  const root = add(scene),
    lid = add(root);
  const split = u(0),
    cover = u(1),
    printOffset = u(0),
    blend = u(0),
    pour = u(0),
    ink = u(inkTexture());
  const sticker = makeSticker(root, renderer, camera, scene),
    compact = u(0);
  const { pressure, contact } = sticker;
  const flavor = u(new T.Vector3()),
    oat = u(0),
    drink = u(0);
  const flavors = [
    [0, 0, 0],
    [0.99, 0.53, 0.112],
    [1, 0.87, 0.63],
    [0.92, 0.166, 0.22],
  ];
  const grasp = u(0);
  const shell = shader(
    { time, split, cover, printOffset, ink, flavor, oat, compact, pressure, contact, grasp },
    paper,
  );
  const cap = shader({ time, split }, plastic);
  shell.side = cap.side = T.FrontSide;
  lathe(
    root,
    [
      [0, -1.402],
      [0.684, -1.402],
      [0.692, -1.448],
      [0.699, -1.46],
      [0.72, -1.46],
      [0.733, -1.445],
      [0.735, -1.42],
      [0.736, -1.408],
      [0.741, -1.387],
      [0.998, 1.13],
      [0.976, 1.13],
      [0.715, -1.38],
      [0, -1.38],
    ],
    shell,
    128,
  );
  const brim = add(root, new T.TorusGeometry(0.999, 0.039, 18, 128), shell);
  brim.geometry.rotateX(PI / 2);
  brim.geometry.translate(0, 1.124, 0);
  lathe(
    lid,
    [
      [0.992, 1.05],
      [1.026, 1.014],
      [1.041, 0.991],
      [1.063, 0.99],
      [1.076, 1.001],
      [1.077, 1.021],
      [1.074, 1.041],
      [1.059, 1.076],
      [1.055, 1.087],
      [1.046, 1.096],
      [1.043, 1.11],
      [1.042, 1.158],
      [1.028, 1.182],
      [0.99, 1.19],
      [0.969, 1.21],
      [0.958, 1.212],
      [0.955, 1.223],
      [0.934, 1.372],
      [0.929, 1.388],
      [0.92, 1.399],
      [0.91, 1.404],
      [0.836, 1.404],
      [0.822, 1.397],
      [0.818, 1.383],
      [0.797, 1.373],
      [0.756, 1.374],
      [0.743, 1.369],
      [0.739, 1.348],
      [0.727, 1.343],
      [0.7, 1.34],
      [0.195, 1.336],
      [0, 1.338],
    ],
    cap,
    144,
  );
  const holeGroup = add(lid);
  holeGroup.rotation.y = -0.63;
  const port = add(
    holeGroup,
    new T.SphereGeometry(1, 40, 12),
    shader({ split, time }, dissolve + 'void main(){separate();gl_FragColor=vec4(.014,.007,.004,1.);}'),
  );
  port.position.set(0, 1.404, 0.87);
  port.scale.set(0.108, 0.003, 0.035);
  const portRim = add(holeGroup, new T.TorusGeometry(1, 0.095, 9, 48), cap);
  portRim.rotation.x = -PI / 2;
  portRim.position.copy(port.position);
  portRim.scale.set(0.112, 0.04, 0.108);
  const vent = add(lid, new T.SphereGeometry(0.014, 16, 8), port.material);
  vent.position.set(0.13, 1.333, -0.56);
  // Coffee surface and continuous stream live in the same local space.
  const surface = lathe(
    root,
    [
      [0.969, 0],
      [0.946, -0.009],
      [0.68, -0.009],
      [0, -0.009],
    ],
    shader({ ...tex, blend, pour, time, flavor, oat, drink }, coffee),
    112,
  );
  const stream = add(root),
    liquid = shader({ time, oat }, milk);
  const geo = new T.PlaneGeometry(1, 1, 24, 80),
    pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++)
    pos.setXYZ(i, geo.attributes.uv.getX(i) * TAU, geo.attributes.uv.getY(i) * 5, 0);
  const jet = add(stream, geo, shader({ time, oat }, milk, streamVertex));
  jet.frustumCulled = false;
  const dropGeo = new T.SphereGeometry(1, 12, 9);
  const drops = Array.from({ length: 27 }, (_, i) => ({
    obj: add(stream, dropGeo, liquid),
    a: rand() * TAU,
    phase: rand(),
    size: rand() * 0.023 + 0.008,
  }));
  const splash = lathe(
    stream,
    [
      [0.27, -0.015],
      [0.225, 0.016],
      [0.179, 0.035],
      [0.14, 0.069],
      [0.113, 0.104],
      [0.091, 0.15],
      [0.08, 0.04],
    ],
    liquid,
    48,
  );
  return {
    root,
    lid,
    update(t, tm, diss, lift, milkAmount, latteAmount, mobile) {
      grasp.value = s(5.76, 5.87, t);
      compact.value = s(5.01, 5.238, t);
      sticker.update(t, recipe.name, mobile);
      flavor.value.fromArray(flavors[t > 3 ? recipe.syrup : 0]);
      oat.value = t > 3 ? recipe.milk * 0.5 : 0;
      drink.value = recipe.coffee;
      split.value = diss;
      lid.visible = lift < 6.2;
      lid.position.y = lift;
      lid.rotation.z = -lift * 0.04;
      cover.value = 1 - s(0, 0.15, lift);
      printOffset.value = 0.075 * s(5.55, 5.76, t);
      surface.visible = t > 3.18 && lift > 0.008;
      surface.position.y = 0.87 + 0.205 * latteAmount;
      blend.value = latteAmount;
      pour.value = milkAmount;
      stream.visible = milkAmount > 0.001;
      if (stream.visible) {
        stream.position.set(0, surface.position.y - 0.012, 0);
        stream.rotation.x = -root.rotation.x; // gravity is vertical in world space
        stream.scale.set(milkAmount, 1, milkAmount);
        splash.rotation.x = root.rotation.x;
        splash.scale.setScalar(0.98 + 0.045 * sin(tm * 13));
        drops.forEach(({ obj, a, phase, size }) => {
          const f = (phase + tm * (0.53 + size * 8)) % 1;
          const h = (0.24 + size * 14) * 4 * f * (1 - f);
          const r = 0.115 + f * (0.37 + size * 11);
          obj.position.set(sin(a) * r, h - 0.36 * cos(a) * r, cos(a) * r);
          obj.scale.set(size, size * (1 + Math.abs(1 - 2 * f)), size);
        });
      }
    },
  };
}
