/* Inflow / outflow boundary-condition markers */
// BC markers
const bcs = [];
for (const [k, col, txt] of [['in', '#4cc9f0', 'INFLOW'], ['out', '#ffb454', 'OUTFLOW']]) {
    const a = H.bc[k], mx = (a[0][0] + a[1][0]) / 2, my = (a[0][1] + a[1][1]) / 2, g = dem[Math.min(399, Math.max(0, 399 - Math.round(my))) * E + Math.min(399, Math.max(0, Math.round(mx)))];
    const el = Object.assign(document.createElement('div'), { className: 'lbl glass', textContent: txt });
    el.style.color = col;
    document.body.appendChild(el);
    const pts = a.map(p => new THREE.Vector3(p[0] - 200, 0, 200 - p[1]));
    const ln = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: col }));
    ln.frustumCulled = false;
    sc.add(ln);
    bcs.push({ el, ln, g, pts, v: new THREE.Vector3(mx - 200, 0, 200 - my) });
}
