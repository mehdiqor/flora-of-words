import * as T from "three";
import { garden, type Stem } from "./garden";
import { atlas } from "./text";
import { shot, Trail } from "./motion";
const common = `
uniform float stage, morph, clockTime;
uniform vec3 pigments[5];
varying vec3 colorOut;
vec3 paint(float region,float brightness){
 vec3 tint=pigments[int(region/10.)];
 region=mod(region,10.);
 vec3 pigment=region>3.5?vec3(.88,.43,.115):region<.5?tint:region<2.5?vec3(.27,.79,.57):vec3(1.,.68,.22);
 return pigment*brightness+mix(vec3(0.),vec3(.44,.36,.33),smoothstep(.86,1.32,brightness));
}
vec3 grow(vec3 p){
 float b=smoothstep(.48,1.,stage);
 float head=smoothstep(.1,.75,p.y);
 p.xz*=mix(1.,.24+.76*b,head);
 p.y+=head*(1.-b)*length(p.xz);
 return p;
}
`;
const vertex =
  common +
  `
attribute vec3 dest, previous, tangentLine, norm;
attribute vec4 info, rect;
varying vec2 tex;
varying float blur;
uniform float aperture, focusZ, pixelSize, radius;
uniform vec3 trail[8];
uniform bool stirring;
uniform float closeUp;
void main(){
 float seed=info.w;
 float t=smoothstep(seed*.21,.48+seed*.14,stage);
 vec3 p=grow(mix(previous,dest,morph));
 float theta=seed*424.+clockTime*.29+(1.-t)*3.;
 p+=vec3(cos(theta)*6.,sin(2223.*seed)*5.,sin(theta)*6.)*(1.-t);
 p.y+=sin(clockTime*1.3+seed*62.)*.002;
 vec4 center=modelViewMatrix*vec4(p,1.);
 // Work in CSS pixels so the same gesture works at every zoom and DPR.
 vec2 screen=center.xy/pixelSize;
 float force=0.;
 vec2 away=vec2(0.);
 if(stirring) for(int i=0;i<8;i++){
   vec2 delta=screen-trail[i].xy;
   float f=(1.-smoothstep(0.,radius,length(delta)))*smoothstep(0.,1.,trail[i].z);
   if(f>force){force=f;away=delta;}
 }
 if(force>0.){
   vec2 jitter=vec2(cos(seed*142.),sin(seed*142.));
   vec2 radial=normalize(away+radius*.24*jitter+vec2(.0001));
   center.xy+=pixelSize*radius*force*(radial+.48*jitter+.36*vec2(-radial.y,radial.x));
   center.z+=force*(.42+.8*seed);
 }
 blur=aperture*smoothstep(.22,2.2,abs(center.z+20.-focusZ));
 vec3 baseline=mat3(modelViewMatrix)*tangentLine;
 vec2 d=normalize(baseline.xy+vec2(.0001,0.));
 if(d.x<0.)d=-d;
 d=normalize(mix(d,vec2(1.,0.),.12+.48*closeUp));
 float facing=abs((normalMatrix*norm).z);
 float w=info.z*mix(.55,1.02,length(baseline.xy));
 w*=mix(1.,.84,closeUp);
 float h=clamp(w*rect.w/rect.z,.018,.057);
 if(closeUp>0. && seed>1.-closeUp*.45*(1.-facing)){gl_Position=vec4(2.,2.,2.,1.);return;}
 center.xy+=d*position.x*w+vec2(-d.y,d.x)*position.y*h;
 center.z+=.021;
 gl_Position=projectionMatrix*center;
 tex=rect.xy+uv*rect.zw;
 vec3 key=normalize(vec3(cos(stage*4.),.7,.65));
 float light=abs(dot(normalMatrix*norm,key));
 float sweep=exp(-pow(abs(center.x+center.y*.45-6.*(stage-.55)),2.));
 colorOut=paint(info.x,info.y*(.76+.54*facing))*(.62+.38*t);
 colorOut*=1.+aperture*(light*.46+sweep*.32-.4);
 colorOut+=force*vec3(.68,.48,.32);
}
`;
const fragment = `
uniform sampler2D letters;
varying float blur;
varying vec2 tex;
varying vec3 colorOut;
void main(){
 float a=texture2D(letters,tex,blur*2.7).a;
 if(a<.055)discard;
 gl_FragColor=vec4(colorOut,min(1.,a*2.35)*(1.-.6*blur));
}`;
export function createScene(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
  });
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-4, 4, 4, -4, 0.1, 80);
  camera.position.z = 20;
  const group = new T.Group();
  scene.add(group);
  const trail = new Trail();
  const uniforms = {
    trail: { value: trail.points },
    pixelSize: { value: 1 },
    radius: { value: 80 },
    aperture: { value: 0 },
    focusZ: { value: 0 },
    pigments: { value: Array.from({ length: 5 }, () => new T.Vector3()) },
    stirring: { value: false },
    closeUp: { value: 0 },
    stage: { value: 1 },
    morph: { value: 1 },
    clockTime: { value: 0 },
    letters: { value: new T.Texture() },
  };
  const material = new T.ShaderMaterial({
    uniforms,
    vertexShader: vertex,
    fragmentShader: fragment,
    transparent: true,
    depthWrite: false,
  });
  const base = new T.ShaderMaterial({
    uniforms,
    side: T.DoubleSide,
    vertexShader:
      common +
      `
 attribute vec2 shade;
 void main(){
 colorOut=paint(shade.x,shade.y*shade.y)*.235+vec3(.028,.012,.023);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(grow(position),1.);
 }`,
    fragmentShader:
      "varying vec3 colorOut; void main(){gl_FragColor=vec4(colorOut,1.);}",
  });
  const edge = new T.LineBasicMaterial({
    transparent: true,
    opacity: 0.46,
    depthWrite: false,
  });
  const skin = new T.Mesh(new T.BufferGeometry(), base),
    lines = new T.LineSegments(new T.BufferGeometry(), edge);
  const cloud = new T.Mesh(new T.InstancedBufferGeometry(), material);
  cloud.frustumCulled = false;
  cloud.renderOrder = 2;
  group.add(skin, lines, cloud);
  let data: ReturnType<typeof garden> | undefined;
  function build(id: number, n: number, words: string[], stems: Stem[]) {
    const old = data;
    data = garden(id, n, stems);
    skin.geometry.dispose();
    lines.geometry.dispose();
    cloud.geometry.dispose();
    skin.geometry = new T.BufferGeometry();
    skin.geometry.setAttribute(
      "position",
      new T.Float32BufferAttribute(data.skin, 3),
    );
    skin.geometry.setAttribute(
      "shade",
      new T.Float32BufferAttribute(data.shade, 2),
    );
    skin.geometry.setIndex(data.indices);
    lines.geometry = new T.BufferGeometry().setAttribute(
      "position",
      new T.Float32BufferAttribute(data.rims, 3),
    );
    const g = (cloud.geometry = new T.InstancedBufferGeometry());
    g.instanceCount = n;
    const plane = new T.PlaneGeometry();
    g.setIndex(plane.index);
    g.setAttribute("position", plane.attributes.position);
    g.setAttribute("uv", plane.attributes.uv);
    const set = (name: string, arr: number[], size = 3) =>
      g.setAttribute(
        name,
        new T.InstancedBufferAttribute(new Float32Array(arr), size),
      );
    set("dest", data.pos);
    set("previous", old?.pos.length === data.pos.length ? old.pos : data.pos);
    set("tangentLine", data.dir);
    set("norm", data.normal);
    set("info", data.meta, 4);
    write(words);
  }
  let cachedKey = "";
  let cachedUV: Float32Array | undefined;
  function write(words: string[]) {
    const key = JSON.stringify([cloud.geometry.instanceCount, words]);
    if (key !== cachedKey || !cachedUV) {
      const built = atlas(words, cloud.geometry.instanceCount);
      uniforms.letters.value.dispose();
      uniforms.letters.value = built.texture;
      cachedUV = built.uv;
      cachedKey = key;
    }
    const uv = cachedUV;
    const attr = cloud.geometry.getAttribute("rect");
    if (attr) {
      attr.array.set(uv);
      attr.needsUpdate = true;
    } else
      cloud.geometry.setAttribute(
        "rect",
        new T.InstancedBufferAttribute(uv, 4),
      );
  }
  let height = innerHeight;
  function resize(
    dpr: number,
    width = innerWidth,
    hPixels = innerHeight,
    studio = false,
  ) {
    height = hPixels;
    const aspect = width / height;
    const h = Math.max(!studio && width <= 940 ? 10.9 : 7.85, 5.75 / aspect);
    Object.assign(camera, {
      top: h / 2,
      bottom: -h / 2,
      left: (-h * aspect) / 2,
      right: (h * aspect) / 2,
    });
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
  }
  function draw(
    x: number,
    y: number,
    zoom: number,
    stage: number,
    morph: number,
    clock: number,
    tints: string[],
    cinematic: boolean,
  ) {
    tints.forEach((value, i) =>
      uniforms.pigments.value[i].setFromColor(
        new T.Color(value).convertLinearToSRGB(),
      ),
    );
    uniforms.stirring.value = trail.points.some((v, i) => i % 3 === 2 && v > 0);
    uniforms.closeUp.value = T.MathUtils.smoothstep(zoom, 1.8, 5);
    const lens = shot(stage, cinematic);
    zoom *= lens.zoom;
    uniforms.aperture.value = lens.aperture;
    uniforms.focusZ.value = lens.focus;
    uniforms.pixelSize.value = (camera.top - camera.bottom) / (height * zoom);
    uniforms.radius.value = Math.min(110, Math.max(54, innerWidth * 0.085));
    edge.color.set(tints[0]);
    group.rotation.set(
      x + lens.pitch + 0.018 * Math.sin(clock * 0.58),
      y + lens.yaw + 0.055 * Math.sin(clock * 0.42),
      0.012 * Math.sin(clock * 0.55),
      "XYZ",
    );
    group.position.y =
      (innerWidth < 700 ? -0.06 : 0.14) -
      (1 - 1 / zoom) * 1.46 -
      lens.aperture * 0.37;
    camera.zoom = zoom;
    camera.updateProjectionMatrix();
    uniforms.stage.value = stage;
    uniforms.morph.value = morph;
    uniforms.clockTime.value = clock;
    skin.visible = morph >= 1 && stage > 0.6;
    lines.visible = skin.visible && stage > 0.92 && tints.length === 1;

    renderer.render(scene, camera);
  }
  return { draw, build, write, resize, trail };
}