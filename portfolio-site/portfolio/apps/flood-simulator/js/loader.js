/* Decodes the packed simulation (gzip + base64), then loads the modules in order.
   Modules are classic scripts so the app also works when index.html is opened from disk. */
const MODULES = ["dem","mesh-grid","scene","terrain","water","particles","vegetation","markers","playback","chart","controls","probe","main"];

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'js/' + src + '.js';
    s.async = false;
    s.onload = resolve;
    s.onerror = () => reject(new Error('Could not load ' + src + '.js'));
    document.body.appendChild(s);
  });
}

async function decodeSimulation() {
  const bin = Uint8Array.from(atob(FLOOD_DATA), c => c.charCodeAt(0));
  const buf = await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const hl = new DataView(buf).getUint32(0, true);
  window.H = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hl)));   // header
  window.S = {};                                                                   // typed-array sections
  for (const k in H.sec) {
    const [o, t, sh] = H.sec[k];
    S[k] = new TY[t](buf, 4 + hl + o, sh.reduce((a, b) => a * b, 1));
  }
}

function showError(e) {
  const el = document.getElementById('load');
  if (el) el.textContent = 'Failed to start: ' + (e.message || e);
}
window.addEventListener('error', ev => showError(ev.error || ev.message));

(async () => {
  try {
    await decodeSimulation();
    for (const m of MODULES) await loadScript(m);
  } catch (e) { showError(e); }
})();
