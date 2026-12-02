/* Constants, DEM height field and terrain sampling grid */
const T = H.T, NP = H.NP, ZR = H.zr, G = 256, N = G * G, E = 400;
let EX = 5;
const dem = new Float32Array(E * E);
let hmax = 0;
for (let i = 0; i < dem.length; i++) {
    dem[i] = S.dem[i] / 65535 * ZR;
    if (dem[i] > hmax)
        hmax = dem[i];
}
const terG = new Float32Array(N);
for (let r = 0; r < G; r++)
    for (let c = 0; c < G; c++)
        terG[r * G + c] = dem[Math.round(r / (G - 1) * 399) * E + Math.round(c / (G - 1) * 399)];
