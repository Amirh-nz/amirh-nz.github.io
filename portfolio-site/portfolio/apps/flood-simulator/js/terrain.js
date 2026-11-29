/* Terrain mesh, shaders and skirt */
const tex = new THREE.DataTexture(dem, E, E, THREE.RedFormat, THREE.FloatType);
tex.minFilter = tex.magFilter = THREE.NearestFilter;
tex.needsUpdate = true;
const U = { tH: { value: tex }, uEx: { value: EX }, uTime: { value: 0 }, uMode: { value: 0 }, uCont: { value: 1 }, uHm: { value: hmax } };
const HF = `uniform sampler2D tH;float tx(vec2 i){return texture2D(tH,(clamp(i,0.,399.)+.5)/400.).r;}
float Hs(vec2 uv){vec2 p=uv*400.-.5,i=floor(p),f=p-i;return mix(mix(tx(i),tx(i+vec2(1,0)),f.x),mix(tx(i+vec2(0,1)),tx(i+vec2(1,1)),f.x),f.y);}`;
const mkT = sk => new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, extensions: { derivatives: true }, defines: { SK: sk },
    vertexShader: HF + `attribute float sk;uniform float uEx;varying float vH,vSk;varying vec2 vUv;varying vec3 vP;
void main(){vUv=vec2((position.x+200.)/400.,(position.z+200.)/400.);float h=Hs(clamp(vUv,0.,1.));vH=h;vSk=sk;vec3 p=position;p.y=(sk>.5)?-16.:h*uEx;vP=p;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader: HF + `uniform float uEx,uCont,uHm;varying float vH,vSk;varying vec2 vUv;varying vec3 vP;
vec3 pal(float h){float t=clamp(h/uHm,0.,1.);vec3 a=vec3(.13,.18,.21),b=vec3(.30,.31,.28),c=vec3(.55,.50,.41);return t<.5?mix(a,b,t*2.):mix(b,c,t*2.-1.);}
void main(){vec3 col=pal(vH);
#if SK
col*=mix(.6,.07,vSk)*(.92+.08*sin(vP.y*.9));
#else
float e=1./400.;vec2 g=vec2(Hs(vUv+vec2(e,0.))-Hs(vUv-vec2(e,0.)),Hs(vUv+vec2(0.,e))-Hs(vUv-vec2(0.,e)))*.5*400./2.;
vec3 n=normalize(vec3(-g.x*uEx*.5,1.,-g.y*uEx*.5));vec3 L=normalize(vec3(-.55,.75,.35));
float dif=dot(n,L)*.5+.5;col*=.38+.95*dif;
float ln=1.-smoothstep(0.,fwidth(vH)*1.3+1e-4,abs(fract(vH+.5)-.5));col=mix(col,col*1.9+.04,ln*.35*uCont);
#endif
gl_FragColor=vec4(col,1.);}` });
const tg = new THREE.PlaneGeometry(E, E, G - 1, G - 1);
tg.rotateX(-Math.PI / 2);
tg.setAttribute('sk', new THREE.BufferAttribute(new Float32Array(tg.attributes.position.count), 1));
sc.add(Object.assign(new THREE.Mesh(tg, mkT(0)), { frustumCulled: false }));
{
    const pos = [], sk = [], ix = [], ed = [t => [-200 + 400 * t, -200], t => [200, -200 + 400 * t], t => [200 - 400 * t, 200], t => [-200, 200 - 400 * t]];
    for (const f of ed) {
        const b = pos.length / 3;
        for (let i = 0; i < G; i++) {
            const p = f(i / (G - 1));
            pos.push(p[0], 0, p[1], p[0], 0, p[1]);
            sk.push(0, 1);
            if (i < G - 1) {
                const k = b + 2 * i;
                ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
            }
        }
    }
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    sg.setAttribute('sk', new THREE.Float32BufferAttribute(sk, 1));
    sg.setIndex(ix);
    sc.add(Object.assign(new THREE.Mesh(sg, mkT(1)), { frustumCulled: false }));
}
