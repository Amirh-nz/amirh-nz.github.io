/* Pointer probe (depth and speed tooltip) */
// probe
const tip = $('#tip'), rc = new THREE.Raycaster(), m2 = new THREE.Vector2();
function probe(e) {
    const r = cv.getBoundingClientRect();
    m2.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
    rc.setFromCamera(m2, cam);
    const o = rc.ray.origin, d = rc.ray.direction;
    let hit = null, pt = 0;
    for (let t = 10; t < 2600; t += 3) {
        const x = o.x + d.x * t, y = o.y + d.y * t, z = o.z + d.z * t;
        if (Math.abs(x) > 200 || Math.abs(z) > 200)
            continue;
        const j = Math.round((z + 200) / E * (G - 1)) * G + Math.round((x + 200) / E * (G - 1));
        if (y < (mskG[j] > .5 ? Math.max(terG[j], wseG[j]) : terG[j]) * EX) {
            hit = j;
            break;
        }
        pt = t;
    }
    if (hit === null) {
        tip.style.display = 'none';
        return;
    }
    const dep = mskG[hit] > .5 ? Math.max(0, wseG[hit] - terG[hit]) : 0;
    tip.innerHTML = (dep > .012 ? 'Depth <b>' + dep.toFixed(2) + ' m</b> · Speed <b>' + spdG[hit].toFixed(2) + ' m/s</b><br>' : 'Dry ground<br>') + '<span style="color:var(--mut)">Elevation ' + (H.zmin + terG[hit]).toFixed(2) + ' m</span>';
    tip.style.display = 'block';
    tip.style.left = Math.min(innerWidth - 210, e.clientX + 16) + 'px';
    tip.style.top = (e.clientY + 16) + 'px';
}
cv.addEventListener('pointermove', probe);
cv.addEventListener('pointerleave', () => tip.style.display = 'none');
cv.addEventListener('pointerdown', probe);
