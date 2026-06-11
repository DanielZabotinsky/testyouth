export const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
export const round = (value, places = 0) => Number(value.toFixed(places));

export function uid(prefix = 'id') {
  const random = crypto?.getRandomValues ? crypto.getRandomValues(new Uint32Array(1))[0].toString(36) : Math.random().toString(36).slice(2);
  return `${prefix}_${Date.now().toString(36)}_${random}`;
}

export function rand() {
  if (crypto?.getRandomValues) {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    return arr[0] / 2 ** 32;
  }
  return Math.random();
}

export function randInt(min, max) {
  return Math.floor(rand() * (max - min + 1)) + min;
}

export function pick(list) {
  return list[Math.floor(rand() * list.length)];
}

export function chance(probability) {
  return rand() < probability;
}

export function normal(mean = 0, sd = 1) {
  const u1 = Math.max(rand(), 1e-9);
  const u2 = Math.max(rand(), 1e-9);
  const z0 = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
  return z0 * sd + mean;
}

export function weightedPick(entries) {
  const total = entries.reduce((sum, item) => sum + item.weight, 0);
  let roll = rand() * total;
  for (const item of entries) {
    roll -= item.weight;
    if (roll <= 0) return item.value;
  }
  return entries.at(-1).value;
}

export function stars(level, max = 7) {
  const full = '★'.repeat(clamp(Math.round(level), 0, max));
  const empty = '☆'.repeat(Math.max(0, max - full.length));
  return `${full}${empty}`;
}

export function starLevel(level) {
  return '★ '.repeat(clamp(Math.round(level), 1, 6)).trim();
}

export function downloadJson(filename, payload) {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function deepClone(value) {
  return JSON.parse(JSON.stringify(value));
}

export function avg(values) {
  if (!values.length) return 0;
  return values.reduce((sum, n) => sum + n, 0) / values.length;
}
