/** Gölgelendirici çiftinin adı: çevirici de oyun da aynı hesabı yapar */
export function golgeAd(vs, fs, df) {
  const s = Object.keys(df || {}).sort().map(k => k + ' ' + df[k]).join('|') + '\n' + vs + '\n@@\n' + fs; let a = 0xdeadbeef, b = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}
