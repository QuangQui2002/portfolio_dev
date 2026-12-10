/* Ghép bản dịch lên dữ liệu gốc: object ghép theo khoá, mảng ghép theo thứ tự */
const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);

export function overlay(base, patch) {
  if (patch === undefined) return base;
  if (Array.isArray(base) && Array.isArray(patch)) {
    return base.map((item, i) => (i < patch.length ? overlay(item, patch[i]) : item));
  }
  if (isObj(base) && isObj(patch)) {
    const out = { ...base };
    for (const [k, v] of Object.entries(patch)) out[k] = k in base ? overlay(base[k], v) : v;
    return out;
  }
  return patch;
}
