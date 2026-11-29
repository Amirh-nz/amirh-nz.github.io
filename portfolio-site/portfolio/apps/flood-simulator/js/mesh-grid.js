/* Triangle lookup (barycentric) and per-frame grid buffers */
// vertex -> triangle lookup (barycentric)
const vt = new Int32Array(N).fill(-1), vb = new Float32Array(N * 3), P = S.pts, TR = S.tri;
for (let t = 0; t < H.ntri; t++) {
    const a = TR[3 * t], b = TR[3 * t + 1], c = TR[3 * t + 2], ax = P[2 * a], ay = P[2 * a + 1], bx = P[2 * b], by = P[2 * b + 1], cx = P[2 * c], cy = P[2 * c + 1];
    const d = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
    if (Math.abs(d) < 1e-9)
        continue;
    const c0 = Math.max(0, Math.floor(Math.min(ax, bx, cx) / E * (G - 1)) - 1), c1 = Math.min(G - 1, Math.ceil(Math.max(ax, bx, cx) / E * (G - 1)) + 1);
    const r0 = Math.max(0, Math.floor((1 - Math.max(ay, by, cy) / E) * (G - 1)) - 1), r1 = Math.min(G - 1, Math.ceil((1 - Math.min(ay, by, cy) / E) * (G - 1)) + 1);
    for (let r = r0; r <= r1; r++)
        for (let q = c0; q <= c1; q++) {
            const x = q / (G - 1) * E, y = (1 - r / (G - 1)) * E;
            const l1 = ((by - cy) * (x - cx) + (cx - bx) * (y - cy)) / d, l2 = ((cy - ay) * (x - cx) + (ax - cx) * (y - cy)) / d, l3 = 1 - l1 - l2, e = -1e-5;
            if (l1 >= e && l2 >= e && l3 >= e) {
                const i = r * G + q;
                vt[i] = t;
                vb[3 * i] = l1;
                vb[3 * i + 1] = l2;
                vb[3 * i + 2] = l3;
            }
        }
}
const mskG = new Float32Array(N), MK = S.mask, MB = N / 8, wseG = new Float32Array(N), spdG = new Float32Array(N), vxG = new Float32Array(N), vyG = new Float32Array(N), pw = new Float32Array(NP), px = new Float32Array(NP), py = new Float32Array(NP);
