/* Flow streak particles */
// particles
const NPT = 3600, ppx = new Float32Array(NPT), ppz = new Float32Array(NPT), age = new Float32Array(NPT), life = new Float32Array(NPT);
const lp = new Float32Array(NPT * 6), lc = new Float32Array(NPT * 6), lg = new THREE.BufferGeometry();
lg.setAttribute('position', new THREE.BufferAttribute(lp, 3).setUsage(THREE.DynamicDrawUsage));
lg.setAttribute('color', new THREE.BufferAttribute(lc, 3).setUsage(THREE.DynamicDrawUsage));
const lines = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
lines.frustumCulled = false;
lines.renderOrder = 3;
sc.add(lines);
const bil = (a, x, z) => {
    const c = Math.min(G - 1.001, Math.max(0, (x + 200) / E * (G - 1))), r = Math.min(G - 1.001, Math.max(0, (z + 200) / E * (G - 1))), c0 = c | 0, r0 = r | 0, fc = c - c0, fr = r - r0, i = r0 * G + c0;
    return (a[i] * (1 - fc) + a[i + 1] * fc) * (1 - fr) + (a[i + G] * (1 - fc) + a[i + G + 1] * fc) * fr;
};
const spawn = i => {
    for (let k = 0; k < 8; k++) {
        const c = Math.random() * (G - 1) | 0, r = Math.random() * (G - 1) | 0, j = r * G + c;
        if (mskG[j] > .5 && wseG[j] - terG[j] > .25 && spdG[j] > .03) {
            ppx[i] = c / (G - 1) * E - 200;
            ppz[i] = r / (G - 1) * E - 200;
            age[i] = 0;
            life[i] = 1.5 + Math.random() * 3;
            return;
        }
    }
    ppx[i] = 1e4;
    age[i] = 0;
    life[i] = .3;
};
for (let i = 0; i < NPT; i++) {
    spawn(i);
    age[i] = Math.random() * life[i];
}
function stepParticles(dt) {
    const on = $('#t_part').checked;
    lines.visible = on;
    if (!on)
        return;
    const VIS = 5;
    for (let i = 0; i < NPT; i++) {
        age[i] += dt;
        let x = ppx[i], z = ppz[i];
        if (age[i] > life[i] || x < -200 || x > 200 || z < -200 || z > 200 || x > 9e3) {
            spawn(i);
            x = ppx[i];
            z = ppz[i];
        }
        const vx = bil(vxG, x, z), vy = bil(vyG, x, z), w = bil(wseG, x, z), sp = Math.hypot(vx, vy), dep = w - terG[Math.round((z + 200) / E * (G - 1)) * G + Math.round((x + 200) / E * (G - 1))];
        const o = i * 6;
        if (x > 9e3 || dep < .1 || bil(mskG, x, z) < .5) {
            lp.fill(0, o, o + 6);
            lc.fill(0, o, o + 6);
            age[i] = life[i] + 1;
            continue;
        }
        x += vx * dt * VIS;
        z -= vy * dt * VIS;
        ppx[i] = x;
        ppz[i] = z;
        const y = w * EX + .5, L = Math.min(7, Math.max(.8, sp * 2.4)), ux = sp > 1e-3 ? vx / sp : 0, uz = sp > 1e-3 ? -vy / sp : 0;
        lp[o] = x;
        lp[o + 1] = y;
        lp[o + 2] = z;
        lp[o + 3] = x - ux * L;
        lp[o + 4] = y;
        lp[o + 5] = z - uz * L;
        const f = Math.min(age[i] / .5, 1) * Math.min((life[i] - age[i]) / .6, 1) * (.28 + .6 * Math.min(sp / 2.5, 1));
        lc[o] = .7 * f;
        lc[o + 1] = .95 * f;
        lc[o + 2] = f;
        lc[o + 3] = lc[o + 4] = lc[o + 5] = 0;
    }
    lg.attributes.position.needsUpdate = lg.attributes.color.needsUpdate = true;
}
