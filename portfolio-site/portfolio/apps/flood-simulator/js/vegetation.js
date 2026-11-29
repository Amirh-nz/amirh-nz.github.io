/* Procedural trees and houses (illustrative) */
// trees (procedural, illustrative)
const TRS = S.trees, NT = TRS.length / 5, TV = 1.5, dm = new THREE.Object3D();
sc.add(new THREE.HemisphereLight(0xbcd4ff, 0x1b2230, .9));
{
    const dl = new THREE.DirectionalLight(0xffffff, .8);
    dl.position.set(-165, 225, 105);
    sc.add(dl);
}
const IM = g => { const m = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial(), NT); m.frustumCulled = false; sc.add(m); return m; };
const trunk = IM(new THREE.CylinderGeometry(.18, .28, 1, 5).translate(0, .5, 0)), crown = IM(new THREE.IcosahedronGeometry(1, 0)), cone = IM(new THREE.ConeGeometry(1, 2.4, 6).translate(0, 1.2, 0));
function placeTrees() {
    const col = new THREE.Color(), Z = new THREE.Vector3(0, 0, 0);
    for (let i = 0; i < NT; i++) {
        const x = TRS[5 * i], y = TRS[5 * i + 1], con = TRS[5 * i + 2] > .5, s = TRS[5 * i + 3] * TV, h = TRS[5 * i + 4], g = dem[Math.min(399, Math.max(0, 399 - Math.round(y))) * E + Math.min(399, Math.max(0, Math.round(x)))] * EX, X = x - 200, Zz = 200 - y;
        dm.rotation.y = h * 6.28;
        dm.position.set(X, g, Zz);
        dm.scale.set(s, s * 3.2, s);
        dm.updateMatrix();
        trunk.setMatrixAt(i, dm.matrix);
        col.setHSL(.07, .35, .16);
        trunk.setColorAt(i, col);
        const a = con ? cone : crown, b = con ? crown : cone;
        dm.position.set(X, g + s * (con ? 2.2 : 4.2), Zz);
        con ? dm.scale.set(s * 1.5, s * 1.9, s * 1.5) : dm.scale.set(s * 2.3, s * 2, s * 2.3);
        dm.updateMatrix();
        a.setMatrixAt(i, dm.matrix);
        col.setHSL(con ? .40 + h * .04 : .25 + h * .09, .38, con ? .13 + h * .07 : .2 + h * .1);
        a.setColorAt(i, col);
        b.setColorAt(i, col);
        dm.scale.copy(Z);
        dm.updateMatrix();
        b.setMatrixAt(i, dm.matrix);
    }
    for (const m of [trunk, crown, cone]) {
        m.instanceMatrix.needsUpdate = true;
        m.instanceColor.needsUpdate = true;
    }
}
placeTrees();
const HS = S.houses, NH = HS.length / 5, hw = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0), new THREE.MeshLambertMaterial(), Math.max(NH, 1)), hr = new THREE.InstancedMesh(new THREE.ConeGeometry(.78, 1, 4).rotateY(Math.PI / 4).translate(0, .5, 0), new THREE.MeshLambertMaterial(), Math.max(NH, 1));
hw.count = hr.count = NH;
hw.frustumCulled = hr.frustumCulled = false;
sc.add(hw, hr);
function placeHouses() {
    const c = new THREE.Color();
    for (let i = 0; i < NH; i++) {
        const x = HS[5 * i], y = HS[5 * i + 1], w = HS[5 * i + 2] * 1.6, d = HS[5 * i + 3] * 1.6, g = dem[Math.min(399, Math.max(0, 399 - Math.round(y))) * E + Math.min(399, Math.max(0, Math.round(x)))] * EX - .6;
        dm.rotation.set(0, HS[5 * i + 4], 0);
        dm.position.set(x - 200, g, 200 - y);
        dm.scale.set(w, 6, d);
        dm.updateMatrix();
        hw.setMatrixAt(i, dm.matrix);
        c.setHSL(.09, .12, .6 + ((i * 37) % 10) / 60);
        hw.setColorAt(i, c);
        dm.position.y = g + 6;
        dm.scale.set(w * 1.12, 4.2, d * 1.12);
        dm.updateMatrix();
        hr.setMatrixAt(i, dm.matrix);
        c.setHSL(.03, .45, .28);
        hr.setColorAt(i, c);
    }
    for (const m of [hw, hr]) {
        m.instanceMatrix.needsUpdate = true;
        if (m.instanceColor)
            m.instanceColor.needsUpdate = true;
    }
}
placeHouses();
