/* What the sky is like where the visitor is, for js/weather.js. It runs on vercel, not in the browser. The page only asks for it when somebody has told gunn that he can check.
   Vercel can tell roughly where somebody is from their connection. This rounds that off to the nearest half a degree, about 50 km, and asks open-meteo.com what the weather is like there.
   It sends back only the answer, never the place, and it doesn't write anything down:
   kind: what the weather is. rise, set: when the sun comes up and goes down, in minutes after midnight there. ahead: how many minutes their clock is ahead of utc.
   If anything goes wrong it sends back nothing, and the site goes by the visitor's own clock. */

/* open-meteo gives the weather as a number. each of these covers every number up to and including its own */
const KINDS = [[1, 'clear'], [2, 'some'], [3, 'cloud'], [48, 'fog'], [57, 'drizzle'], [67, 'rain'], [77, 'snow'], [82, 'rain'], [86, 'snow'], [99, 'storm']];
const minutes = t => { const [h, m] = t.slice(11, 16).split(':').map(Number); return h * 60 + m; };
const HALF_AN_HOUR = 18e5, kept = new Map();

async function look(lat, lon) {
  const key = lat + ',' + lon, was = kept.get(key); if (was && Date.now() - was.at < HALF_AN_HOUR) return was.sky;
  const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=weather_code&daily=sunrise,sunset,daylight_duration&timezone=auto&forecast_days=1`, { signal: AbortSignal.timeout(3000) });
  if (!r.ok) return null;
  const d = await r.json(), light = d.daily.daylight_duration[0] / 60, always = light > 1430, never = light < 10;             // close to the poles it can be day for weeks, or night
  const sky = { kind: KINDS.find(([top]) => d.current.weather_code <= top)[1], rise: always ? -120 : never ? 720 : minutes(d.daily.sunrise[0]), set: always ? 1560 : never ? 720 : minutes(d.daily.sunset[0]), ahead: Math.round(d.utc_offset_seconds / 60) };
  if (kept.size > 200) kept.clear(); kept.set(key, { sky, at: Date.now() }); return sky;
}

module.exports = async (req, res) => {
  const [lat, lon] = ['latitude', 'longitude'].map(k => Math.round(parseFloat(req.headers['x-vercel-ip-' + k]) * 2) / 2);
  let sky = null; if (Math.abs(lat) <= 90 && Math.abs(lon) <= 180) try { sky = await look(lat, lon); } catch (e) { /* no weather today */ }
  res.setHeader('Cache-Control', 'no-store');
  if (!sky) { res.statusCode = 204; return res.end(); }
  res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(sky));
};
