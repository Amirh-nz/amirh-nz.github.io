/* Water surface mesh and shader */
// water
const wg = new THREE.PlaneGeometry(E, E, G - 1, G - 1);
wg.rotateX(-Math.PI / 2);
wg.setAttribute('wse', new THREE.BufferAttribute(wseG, 1).setUsage(THREE.DynamicDrawUsage));
wg.setAttribute('msk', new THREE.BufferAttribute(mskG, 1).setUsage(THREE.DynamicDrawUsage));
wg.setAttribute('spd', new THREE.BufferAttribute(spdG, 1).setUsage(THREE.DynamicDrawUsage));
const wm = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, extensions: { derivatives: true },
    vertexShader: `attribute float wse,spd,msk;uniform float uEx;varying float vW,vS,vM;varying vec2 vUv;varying vec3 vP;
void main(){vUv=vec2((position.x+200.)/400.,(position.z+200.)/400.);vW=wse;vS=spd;vM=msk;vec3 p=position;p.y=wse*uEx+.03;vP=p;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader: HF + `uniform float uTime;uniform int uMode;varying float vW,vS,vM;varying vec2 vUv;varying vec3 vP;
vec3 rD(float t){vec3 a=vec3(.62,.93,.96),b=vec3(.16,.68,.9),c=vec3(.06,.33,.74),e=vec3(.1,.12,.45);return t<.25?mix(a,b,t/.25):t<.55?mix(b,c,(t-.25)/.3):mix(c,e,(t-.55)/.45);}
vec3 rS(float t){vec3 a=vec3(.08,.14,.4),b=vec3(.1,.65,.75),c=vec3(.99,.86,.25),e=vec3(.92,.25,.18);return t<.33?mix(a,b,t/.33):t<.66?mix(b,c,(t-.33)/.33):mix(c,e,(t-.66)/.34);}
void main(){float d=vW-Hs(vUv);if(d<.012||vM<.5)discard;
vec3 col=uMode==0?rD(clamp(d/4.,0.,1.)):rS(clamp(vS/3.,0.,1.));
vec2 q=vP.xz*.4;float amp=.05+.05*min(vS,2.);
vec3 n=normalize(vec3(sin(q.x*2.1+uTime*1.3)*cos(q.y*1.7-uTime)*amp+sin(q.y*3.3+uTime*.9)*amp*.5,1.,cos(q.y*2.3-uTime*1.1)*sin(q.x*1.3+uTime*.8)*amp+cos(q.x*3.1-uTime)*amp*.5));
vec3 V=normalize(cameraPosition-vP),L=normalize(vec3(-.55,.75,.35));
float fr=pow(1.-max(dot(n,V),0.),3.);col=mix(col,vec3(.6,.78,.95),fr*.35);
col+=pow(max(dot(n,normalize(L+V)),0.),140.)*.7;
float foam=1.-smoothstep(.012,.13,d);col=mix(col,vec3(.93,.99,1.),foam*.6);
gl_FragColor=vec4(col,mix(.55,.93,smoothstep(0.,1.4,d))+foam*.07);}` });
const wmesh = new THREE.Mesh(wg, wm);
wmesh.frustumCulled = false;
wmesh.renderOrder = 2;
sc.add(wmesh);
