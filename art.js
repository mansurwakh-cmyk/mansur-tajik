// Original vector drawings for the tiles (no downloaded images).
const ART = (() => {
  const svg = b => `<svg class="art" viewBox="0 0 40 30"><rect width="40" height="30" fill="#bfe3ff"/>${b}<rect y="26" width="40" height="4" fill="#6aa84f"/></svg>`;
  const P = (d, f) => `<path d="${d}" fill="${f}"/>`, R = (x, y, w, h, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`, C = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
  const peaks = P('M0 26L12 6L20 18L28 4L40 26Z', '#6b7f99') + P('M9 11L12 6L15 11ZM24 11L28 4L32 11Z', '#fff');
  const trees = [6, 20, 34].map(x => R(x - 1, 18, 2, 8, '#7a4b22') + C(x, 15, 6, '#2f8f4e')).join('');
  const columns = (roof) => P(`M4 11L20 ${roof}L36 11Z`, '#d9b25f') + R(5, 11, 30, 15, '#f6efe0') + [8, 14, 24, 30].map(x => R(x, 13, 2, 13, '#c9bfa8')).join('') + R(18, 18, 4, 8, '#7a4b22');
  const dome = R(8, 14, 24, 12, '#e8d3a0') + P('M12 14Q20 -1 28 14Z', '#1f8fa8') + P('M17 26v-7q3-4 6 0v7Z', '#5b3a1a') + R(3, 8, 3, 18, '#d9b25f') + R(34, 8, 3, 18, '#d9b25f');
  const fort = R(3, 14, 34, 12, '#c8955a') + [3, 9, 28, 34].map(x => R(x, 9, 3, 5, '#c8955a')).join('') + P('M15 26v-8q5-7 10 0v8Z', '#5b3a1a');
  const dam = P('M0 26L0 6L10 12V26ZM40 26V6L30 12V26Z', '#8b7355') + P('M9 12H31L28 26H12Z', '#c9ced6') + [15, 20, 25].map(x => R(x - 1, 14, 2, 12, '#3da5ff')).join('');
  const lake = peaks + P('M0 26Q10 18 20 21T40 20V26Z', '#1787c9');
  const road = peaks + P('M14 30L19 16H22L30 30Z', '#4a4f57') + P('M20 28L20.5 20H21L22 28Z', '#ffd43b');
  const station = R(6, 8, 28, 14, '#c0392b') + [10, 18, 26].map(x => R(x, 11, 5, 5, '#fff')).join('') + C(12, 23, 3, '#222') + C(28, 23, 3, '#222');
  const monument = R(17, 8, 6, 18, '#d9d2c0') + C(20, 6, 3, '#c9a227') + P('M7 26V16Q20 -4 33 16V26H29V17Q20 3 11 17V26Z', '#e8c56a');
  const flag = R(10, 3, 2, 23, '#888') + R(12, 4, 22, 4, '#cc0000') + R(12, 8, 22, 5, '#fff') + R(12, 13, 22, 4, '#006600') + C(23, 10.5, 1.5, '#e8b923');
  const palace = columns(6) + P('M14 8Q20 -4 26 8Z', '#e8b923');
  const city = [[3, 12], [12, 6], [21, 15], [30, 9]].map(([x, y]) => R(x, y, 7, 26 - y, '#e8d9c0') + R(x + 2, y + 2, 3, 3, '#4a78a8') + R(x + 2, y + 8, 3, 3, '#4a78a8')).join('');
  const flowers = trees + [4, 12, 26, 32, 38].map((x, i) => C(x, 24, 2.5, i % 2 ? '#ffd43b' : '#e64980')).join('');
  const fruit = R(19, 16, 2, 10, '#7a4b22') + C(20, 12, 10, '#2f8f4e') + [[15, 9], [23, 8], [26, 15], [18, 16]].map(([x, y]) => C(x, y, 2.3, '#ff922b')).join('');
  const factory = R(5, 15, 24, 11, '#9aa0a8') + P('M5 15l6-6v6l6-6v6l6-6v6Z', '#7d848d') + R(31, 6, 5, 20, '#b0413e') + C(35, 4, 3, '#eee');
  const byTile = { 1: trees, 3: factory, 5: station, 6: fruit, 8: dome, 9: fort, 11: city, 12: dam, 13: columns(3), 14: peaks, 15: station, 16: dam, 18: factory, 19: fort, 21: fort, 23: lake, 24: road, 25: station, 26: peaks, 27: trees, 28: dam, 29: flowers, 31: columns(2), 32: columns(4), 34: monument, 35: station, 37: flag, 39: palace };
  return i => byTile[i] ? svg(byTile[i]) : null;
})();
if (typeof module !== 'undefined') module.exports = ART;
