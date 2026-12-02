/* UI controls: play, speed, layers, colour mode */
$('#play').innerHTML = '<svg viewBox="0 0 16 16" id="ic"></svg>';
const icon = () => $('#ic').innerHTML = playing ? '<rect x="2.5" y="1.5" width="4" height="13" rx="1"/><rect x="9.5" y="1.5" width="4" height="13" rx="1"/>' : '<path d="M3 1.5v13l11-6.5z"/>';
icon();
$('#play').onclick = () => { playing = !playing; icon(); };
addEventListener('keydown', e => { if (e.code === 'Space') {
    e.preventDefault();
    $('#play').onclick();
} });
sl.oninput = () => { fr = +sl.value; setFrame(fr); };
document.querySelectorAll('#spd button').forEach(b => b.onclick = () => { rate = +b.dataset.s; document.querySelectorAll('#spd button').forEach(x => x.classList.toggle('on', x === b)); });
const seek = e => { const r = ch.getBoundingClientRect(); fr = Math.min(T - 1, Math.max(0, (e.clientX - r.left - 6) / (r.width - 12) * (T - 1))); setFrame(fr); };
let dr = 0;
ch.onpointerdown = e => { dr = 1; ch.setPointerCapture(e.pointerId); seek(e); };
ch.onpointermove = e => { if (dr)
    seek(e); };
ch.onpointerup = () => dr = 0;
const grad = { 0: ['linear-gradient(90deg,#9eeef5,#29aee6 25%,#1054bd 55%,#1a1f73)', ['0', '1', '2', '3', '≥ 4 m']], 1: ['linear-gradient(90deg,#14246b,#1aa6bf 33%,#fcdb40 66%,#eb402e)', ['0', '1', '2', '≥ 3 m/s']] };
const setMode = m => { U.uMode.value = m; $('#bar').style.background = grad[m][0]; $('#lg').innerHTML = grad[m][1].map(t => '<span>' + t + '</span>').join(''); document.querySelectorAll('#mode button').forEach(b => b.classList.toggle('on', +b.dataset.m === m)); };
document.querySelectorAll('#mode button').forEach(b => b.onclick = () => setMode(+b.dataset.m));
setMode(0);
$('#t_cont').onchange = e => U.uCont.value = e.target.checked ? 1 : 0;
$('#t_rot').onchange = e => ctl.autoRotate = e.target.checked;
$('#t_tree').onchange = e => [trunk, crown, cone, hw, hr].forEach(m => m.visible = e.target.checked);
$('#gear').onclick = () => $('#layers').classList.toggle('open');
