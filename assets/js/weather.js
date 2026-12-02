/* Weather widget. Uses precise location if the visitor already allowed it, otherwise approximate location from IP.
   Services: ipwho.is / ipapi.co (IP lookup), Open-Meteo (weather, no key), BigDataCloud (city name for precise location). */
(() => {
  const box = document.getElementById('weather'); if (!box) return;
  const CODES = [[0, 'Clear'], [1, 'Mostly clear'], [2, 'Partly cloudy'], [3, 'Overcast'], [45, 'Fog'], [48, 'Fog'], [51, 'Light drizzle'], [53, 'Drizzle'], [55, 'Heavy drizzle'], [56, 'Freezing drizzle'], [57, 'Freezing drizzle'], [61, 'Light rain'], [63, 'Rain'], [65, 'Heavy rain'], [66, 'Freezing rain'], [67, 'Freezing rain'], [71, 'Light snow'], [73, 'Snow'], [75, 'Heavy snow'], [77, 'Snow grains'], [80, 'Rain showers'], [81, 'Rain showers'], [82, 'Heavy showers'], [85, 'Snow showers'], [86, 'Snow showers'], [95, 'Thunderstorm'], [96, 'Thunderstorm with hail'], [99, 'Thunderstorm with hail']];
  const cond = c => (CODES.find(x => x[0] === c) || [0, 'Unknown'])[1];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const getJSON = async (u) => { const r = await fetch(u); if (!r.ok) throw new Error(r.status); return r.json(); };
  const geo = () => new Promise((ok, no) => navigator.geolocation.getCurrentPosition(p => ok({ lat: p.coords.latitude, lon: p.coords.longitude }), no, { timeout: 8000, maximumAge: 6e5 }));

  async function ipPlace() {
    try { const d = await getJSON('https://ipwho.is/'); if (d.success !== false && d.latitude != null) return { lat: d.latitude, lon: d.longitude, city: d.city, country: d.country_code }; } catch (e) {}
    const d = await getJSON('https://ipapi.co/json/');
    return { lat: d.latitude, lon: d.longitude, city: d.city, country: d.country_code };
  }
  async function cityFor(lat, lon) {
    try { const d = await getJSON(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`); return { city: d.city || d.locality, country: d.countryCode }; } catch (e) { return {}; }
  }
  async function forecast(p) {
    const u = `https://api.open-meteo.com/v1/forecast?latitude=${p.lat}&longitude=${p.lon}&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=auto&forecast_days=3`;
    return getJSON(u);
  }

  function draw(p, w, precise) {
    const c = w.current, d = w.daily, r = Math.round;
    const days = [1, 2].map(i => `<span><b>${new Date(d.time[i] + 'T12:00').toLocaleDateString('en', { weekday: 'short' })}</b> ${r(d.temperature_2m_min[i])} to ${r(d.temperature_2m_max[i])}°</span>`).join('');
    box.innerHTML = `<div class="wx-place">${esc([p.city, p.country].filter(Boolean).join(', ') || 'Your area')}</div>
      <div class="wx-now"><span class="wx-temp">${r(c.temperature_2m)}°</span><span class="wx-cond">${cond(c.weather_code)}</span></div>
      <div class="wx-meta"><span>Feels like ${r(c.apparent_temperature)}°</span><span>Wind ${r(c.wind_speed_10m)} km/h</span><span>Humidity ${r(c.relative_humidity_2m)}%</span></div>
      <div class="wx-days">${days}</div>
      ${precise ? '' : '<button class="wx-btn" type="button">Use my exact location</button>'}`;
    const b = box.querySelector('.wx-btn'); if (b) b.onclick = exact;
  }
  const fail = msg => { box.innerHTML = `<div class="wx-note">${msg}</div><button class="wx-btn" type="button">Try again</button>`; box.querySelector('.wx-btn').onclick = start; };

  async function run(p, precise) {
    const key = 'wx:' + p.lat.toFixed(2) + ',' + p.lon.toFixed(2);
    try { const c = JSON.parse(sessionStorage.getItem(key)); if (c && Date.now() - c.t < 6e5) return draw(p, c.w, precise); } catch (e) {}
    const w = await forecast(p);
    try { sessionStorage.setItem(key, JSON.stringify({ t: Date.now(), w })); } catch (e) {}
    draw(p, w, precise);
  }
  async function exact() {
    box.innerHTML = '<div class="wx-note">Asking for your location…</div>';
    try { const g = await geo(); await run(Object.assign(g, await cityFor(g.lat, g.lon)), true); }
    catch (e) { start(true); }
  }
  async function start(skipPrecise) {
    box.innerHTML = '<div class="wx-note">Checking the weather…</div>';
    try {
      if (skipPrecise !== true && navigator.permissions && navigator.geolocation) {
        const s = await navigator.permissions.query({ name: 'geolocation' }).catch(() => null);
        if (s && s.state === 'granted') { try { const g = await geo(); return await run(Object.assign(g, await cityFor(g.lat, g.lon)), true); } catch (e) {} }
      }
      await run(await ipPlace(), false);
    } catch (e) { fail('Weather is not available right now.'); }
  }
  start();
})();
