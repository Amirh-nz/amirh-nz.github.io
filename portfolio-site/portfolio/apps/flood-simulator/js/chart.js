/* Hydrograph chart */
function draw(f) {
    const w = ch.clientWidth, h = ch.clientHeight, d = devicePixelRatio || 1;
    if (ch.width !== w * d) {
        ch.width = w * d;
        ch.height = h * d;
    }
    cx.setTransform(d, 0, 0, d, 0, 0);
    cx.clearRect(0, 0, w, h);
    const X = i => 6 + i / (T - 1) * (w - 12), Yy = q => h - 16 - q / (maxQ * 1.08) * (h - 24);
    cx.font = '600 10px Inter,sans-serif';
    cx.fillStyle = 'rgba(143,160,189,.9)';
    cx.strokeStyle = 'rgba(255,255,255,.07)';
    for (let k = 0; k <= 3; k++) {
        const y = Yy(maxQ * k / 3 * .97);
        cx.beginPath();
        cx.moveTo(0, y);
        cx.lineTo(w, y);
        cx.stroke();
    }
    cx.fillText(Math.round(maxQ) + ' m³/s', 8, 11);
    for (let dd = 0; dd <= 6; dd += 1) {
        const i = dd * 96;
        if (i < T)
            cx.fillText('Day ' + dd, Math.min(X(i), w - 34), h - 3);
    }
    const path = (a, col, fill) => {
        cx.beginPath();
        for (let i = 0; i < T; i++)
            i ? cx.lineTo(X(i), Yy(a[i])) : cx.moveTo(X(i), Yy(a[i]));
        cx.strokeStyle = col;
        cx.lineWidth = 2;
        cx.stroke();
        if (fill) {
            cx.lineTo(X(T - 1), h - 16);
            cx.lineTo(X(0), h - 16);
            const g = cx.createLinearGradient(0, 0, 0, h);
            g.addColorStop(0, 'rgba(76,201,240,.35)');
            g.addColorStop(1, 'rgba(76,201,240,0)');
            cx.fillStyle = g;
            cx.fill();
        }
    };
    path(S.q_out, '#ffb454', 0);
    path(S.q_in, '#4cc9f0', 1);
    cx.fillStyle = 'rgba(255,255,255,.85)';
    const x = X(f);
    cx.fillRect(x - .5, 4, 1, h - 20);
    cx.fillStyle = '#fff';
    cx.beginPath();
    cx.arc(x, Yy(lerp(S.q_in, f)), 4.5, 0, 7);
    cx.fill();
}
