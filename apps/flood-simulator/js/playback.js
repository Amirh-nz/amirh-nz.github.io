/* Playback state, time formatting and frame interpolation */
// ---------- state / ui
let fr = 0, playing = true, rate = 6, tmo = 0;
const sl = $('#sl'), ch = $('#chart'), cx = ch.getContext('2d');
sl.max = T - 1;
const maxQ = Math.max(...S.q_in, ...S.q_out), Y0 = Date.UTC(2025, 9, 15, 5, 45);
const fmt = ms => { const d = new Date(ms); return d.getUTCDate() + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getUTCMonth()] + ' ' + d.getUTCFullYear() + ' · ' + String(d.getUTCHours()).padStart(2, '0') + ':' + String(d.getUTCMinutes()).padStart(2, '0'); };
$('#sub').textContent = 'HEC-RAS 2D unsteady · ' + fmt(Y0).split(' · ')[0] + ' → ' + fmt(Y0 + (T - 1) * H.dt_min * 6e4).split(' · ')[0];
const lerp = (a, f) => { const i = Math.min(T - 1, f | 0), j = Math.min(T - 1, i + 1), t = f - i; return a[i] * (1 - t) + a[j] * t; };
function setFrame(f) {
    const i0 = Math.min(T - 1, f | 0), i1 = Math.min(T - 1, i0 + 1), a = f - i0, W = S.wse, V = S.vel, sw = ZR / 65535, sv = 1 / H.vs;
    for (let k = 0; k < NP; k++) {
        pw[k] = ((1 - a) * W[i0 * NP + k] + a * W[i1 * NP + k]) * sw;
        px[k] = ((1 - a) * V[(i0 * NP + k) * 2] + a * V[(i1 * NP + k) * 2]) * sv;
        py[k] = ((1 - a) * V[(i0 * NP + k) * 2 + 1] + a * V[(i1 * NP + k) * 2 + 1]) * sv;
    }
    for (let i = 0; i < N; i++) {
        const t = vt[i];
        if (t < 0) {
            wseG[i] = -5;
            spdG[i] = vxG[i] = vyG[i] = 0;
            continue;
        }
        const a0 = TR[3 * t], a1 = TR[3 * t + 1], a2 = TR[3 * t + 2], l0 = vb[3 * i], l1 = vb[3 * i + 1], l2 = vb[3 * i + 2];
        wseG[i] = l0 * pw[a0] + l1 * pw[a1] + l2 * pw[a2];
        const x = l0 * px[a0] + l1 * px[a1] + l2 * px[a2], y = l0 * py[a0] + l1 * py[a1] + l2 * py[a2];
        vxG[i] = x;
        vyG[i] = y;
        spdG[i] = Math.hypot(x, y);
    }
    for (let i = 0; i < N; i++) {
        const b = i >> 3, k = 7 - (i & 7);
        mskG[i] = (1 - a) * ((MK[i0 * MB + b] >> k) & 1) + a * ((MK[i1 * MB + b] >> k) & 1);
    }
    wg.attributes.msk.needsUpdate = wg.attributes.wse.needsUpdate = wg.attributes.spd.needsUpdate = true;
    const st = S.stats, s = k => { const i = Math.min(T - 1, f | 0), j = Math.min(T - 1, i + 1), t = f - i; return st[i * 4 + k] * (1 - t) + st[j * 4 + k] * t; };
    $('#s_qi').firstChild.nodeValue = lerp(S.q_in, f).toFixed(1);
    $('#s_qo').firstChild.nodeValue = lerp(S.q_out, f).toFixed(1);
    $('#s_d').firstChild.nodeValue = s(0).toFixed(2);
    $('#s_v').firstChild.nodeValue = s(1).toFixed(2);
    $('#s_a').firstChild.nodeValue = (s(2) / 1e4).toFixed(2);
    $('#s_w').firstChild.nodeValue = (s(3) / 1e3).toFixed(1);
    const mins = f * H.dt_min;
    $('#c1').textContent = fmt(Y0 + mins * 6e4);
    const h = mins / 60;
    $('#c2').textContent = 'T + ' + Math.floor(h / 24) + ' d ' + String(Math.floor(h % 24)).padStart(2, '0') + ' h ' + String(Math.round(mins % 60)).padStart(2, '0') + ' m';
    sl.value = f;
    draw(f);
}
