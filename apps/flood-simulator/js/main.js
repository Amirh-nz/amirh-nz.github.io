/* Resize, start-up and render loop */
const rs = () => { R.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); draw(fr); };
addEventListener('resize', rs);
rs();
setFrame(0);
requestAnimationFrame(() => $('#load').style.opacity = 0);
setTimeout(() => $('#load').remove(), 900);
const v3 = new THREE.Vector3();
let last = performance.now();
(function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min(.05, (now - last) / 1000);
    last = now;
    if (playing) {
        fr += rate * dt;
        if (fr > T - 1)
            fr = 0;
        setFrame(fr);
    }
    U.uTime.value = now / 1000;
    for (const b of bcs) {
        if (b.ex !== EX) {
            b.ex = EX;
            b.pts.forEach(q => q.y = b.g * EX);
            b.ln.geometry.setFromPoints(b.pts);
        }
        v3.copy(b.v);
        v3.y = (b.g + 2.5) * EX;
        v3.project(cam);
        b.el.style.opacity = v3.z < 1 ? 1 : 0;
        b.el.style.transform = 'translate(' + ((v3.x * .5 + .5) * innerWidth - 30) + 'px,' + ((-v3.y * .5 + .5) * innerHeight - 30) + 'px)';
    }
    stepParticles(dt);
    ctl.update();
    R.render(sc, cam);
})(last);
