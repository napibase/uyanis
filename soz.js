// Köyde söz: küfür, ağır hakaret, bağlantı ve telefon numarası kimseye gitmez. Oyun da sunucu da bu dosyayı kullanır.
// Kural: şüphede kalınca söz geçer. Bir sözü boş yere kesmek, bir küfrü kaçırmaktan daha çok can sıkar; kaçanı susturma ve şikâyet yakalar.
const DUZ = { ı: 'i', ö: 'o', ü: 'u', ş: 's', ç: 'c', ğ: 'g', â: 'a', î: 'i', û: 'u' }, BENZER = { а: 'a', е: 'e', о: 'o', р: 'p', с: 'c', у: 'y', х: 'x', і: 'i', к: 'k', м: 'm', т: 't', в: 'b', н: 'h', α: 'a', ο: 'o', ε: 'e', ι: 'i', κ: 'k', τ: 't' };
const RAKAM = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', 8: 'b', '@': 'a', $: 's', '€': 'e', '!': 'i', '|': 'i' };
/** Harf süslerini, benzer harfleri, görünmez işaretleri temizler. Büyük I hem ı hem i sayılabildiği için küçültmeyi çağıran seçer */
const ara = y => String(y ?? '').normalize('NFKC').replace(/[\u00ad\u034f\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufe00-\ufe0f\ufeff]/g, '').replace(/[Ѐ-ӿͰ-Ͽ]/g, h => BENZER[h.toLowerCase()] || h), kuc = y => y.replace(/İ/g, 'i').normalize('NFD').replace(/([a-z])([\u0300-\u036f]+)/gi, (_, h, m) => (h + m.replace(/[^\u0306\u0308\u0327]/g, '')).normalize('NFC'));
const duz = y => y.replace(/[ıöüşçğâîû]/g, h => DUZ[h]), tek = y => y.replace(/(\p{L})\1+/gu, '$1');

// Türkçe harfiyle bakılanlar: harfi düşünce başka söze karışır (amin, götür, sıcak, seksen, böke)
const T = [/^am(ı|ın|ını|ına|ında|ından|cık|cığ\p{L}*|ınak\p{L}*|ınag\p{L}*|ınıs\p{L}*|ınıy\p{L}*)$/u, /^göt(?!ür|ze)/, /^piç(?!e?t)/, /^oç$/, /^sıç(t|a[rcy]|ıyo|ıp$|mak|ma$|san)/, /^bok(?![sbe])/, /^seks($|i(?!y)|ü|u|ol|l|c|s)/, /^hure(n|$)/];
// ı ile i ayrı, öbür harfler düz: sıkmak ile karışmasın
const I = /^s(ik(tir|tr$|tim|tin|ti$|tik|tig|er$|er[isl]|eyi|ecem|ecek|eceg|em$|im$|ime|imd|imi|imiz|in$|ini$|ik$|ikl|is$|ism|isl|isi|iyi|iyo|me$|mek|mem|mey|mis|sin|sem|ko|$)|k(tr|tir|tig|erim|eyim|im$))|^zik(tir|ti$|tim|er$|erim|eyim|im$)/, I2 = /^sik(tir|tig|er[isl]|eyim|ecem|iyim|em$|ik$|isem)/, IG = /^sik(k|l|a|ay|int|il|ici|isti|istir|isik)/;
// düz harfle bakılanlar
const D = [/^(amk|amq|aq|amik|mk|sg)$/, /^amk(l|m|n|o)/, /^amin(a|ak|akoy\p{L}*|ako\p{L}*|akk?\p{L}*)$/u, /^amcik/, /^amcig/, /^yarak/, /^yarag/, /^oros[pb]/, /^orus[pb]/, /^orsp/, /^ibne/, /^ipne/, /^gotver/, /^gotlek/, /^gotun[eu]/, /^pezeven/, /^gavat/, /^kahpe/, /^kahbe/, /^kaltak/, /^kaltag/, /^surtuk/, /^fahise/, /^kevase/, /^yavsak/, /^yavsag/, /^serefsiz/, /^haysiyetsiz/, /^namussuz/, /^namusuz/, /^gerizekal/, /^pust(lar|luk)?$/, /^dalyara/, /^tasak/, /^tasag/, /^dasak/, /^dasag/, /^kancik/, /^kancig/, /^porno/, /^(sex|sexy|sexs|nude|nudes)$/, /^es[ck]ort/, /^tecavuz/, /^geber(in)?$/, /^mastur/,
  /^m?o?t?h?e?r?fuck/, /^(fuk|fck|fcking|fuking|stfu|wtf)$/, /^bitch/, /^cunts?$/, /^nig(a|er|as|ers)$/, /^whore/, /^slut/, /^as+hol/, /^pusy/, /^(shit|bulshit|shity)$/, /^dick(head)?$/, /^wank(er|ing)?$/, /^rap(e|ist)$/, /^(hurensohn|fotze|arschloch|wichser)$/];
const DG = /^surtt/, UZUN = /^(yarram|faggot|fags$)/; // iki harfi birden anlam taşıyanlar
// söz öbekleri: iki üç kelimede tamamlananlar
const OBEK = [/\banan[iı]? ?(sik|avrad)/, /\bavrad[iı]n[iı]/, /\bam[iı]na ?k/, /\bgeri zek[aâ]l/, /\b31 ?[cç]ek/, /\bintihar et/, /\bkendini (as|oldur|öldür|vur)(sana|in)?(?![a-zçğıöşü])/, /\bson of a b/, /\bs2[kmrsşc]/];
const BAG = /https?:|www\.|\S+@\S+\.\S+|[\p{L}\p{N}-]{2,}\.(com|net|org|gg|me|tv|xyz|io|ru|info|biz|link|ly|app|shop|com\.tr|gov|edu)(?![\p{L}])|youtu\.be|(?<!\p{L})nokta ?(com|net)(?!\p{L})/iu;
let EK = null; // sunucuyu kuranın eklediği sözler
/** Sunucu sahibi kendi listesini ekler: her satır bir söz başlangıcı */
export const sozEkle = L => { const q = L.map(k => tek(duz(kuc(ara(k)).toLowerCase())).replace(/[^\p{L}]/gu, '')).filter(k => k.length > 1); EK = q.length ? new RegExp(`^(${q.join('|')})`, 'u') : null; return q.length; };

/** Tek kelime: k küçük harfli, Türkçe harfleri yerinde. en: büyük I'nın i sayıldığı okuma, orada yalnız açık küfre bakılır */
const kelime = (k, en) => { const t = tek(k), y = k.replace(/[öüşçğâîû]/g, h => DUZ[h]), d = duz(k), td = tek(d); return T.some(r => r.test(k) || r.test(t)) || (en ? I2.test(y) || I2.test(tek(y)) : !IG.test(y) && (I.test(y) || I.test(tek(y)))) || UZUN.test(d) || !DG.test(d) && D.some(r => r.test(d) || r.test(td)) || !!EK?.test(td); };
const kufur = y => {
  const tr = y.toLocaleLowerCase('tr'), en = y.toLowerCase(); for (const s of tr === en ? [tr] : [tr, en]) {
    const e = s !== tr, q = kuc(s); for (const h of q.split(/[^\p{L}\p{N}@$€!|*.\-_'’]+/u)) { if (!h) continue;
      for (const k of h.split(/[^\p{L}]+/u)) if (k && kelime(k, e)) return true; // olduğu gibi
      const r = h.replace(/[!.]+$/, '').replace(/['’].*$/, ''); if (/\p{L}/u.test(r) && /[0-9@$€!|*._-]/.test(r) && (kelime(r.replace(/[0134578@$€!|]/g, c => RAKAM[c]).replace(/[^\p{L}]/gu, ''), e) || r.includes('*') && kelime(r.replace(/[^\p{L}]/gu, ''), e))) return true; // s1ktir, o.r.o.s.p.u, s*ktir
    }
    for (const m of q.matchAll(/(?<![\p{L}\p{N}])\p{L}(?:[\s._*-]+\p{L}(?![\p{L}\p{N}])){1,}/gu)) { const k = m[0].replace(/[^\p{L}]/gu, ''); if ((k.length > 2 || k === 'oç' || k === 'aq') && kelime(k, e)) return true; } // s i k t i r
    const o2 = q.replace(/[^\p{L}\p{N}]+/gu, ' '), o = tek(duz(o2)); if (OBEK.some(r => r.test(o) || r.test(o2))) return true;
  } return false;
};
/** Söz geçer mi: geçerse null, geçmezse nedeni */
export const sozBak = y => { const q = ara(y); if (!q.trim()) return null; if (BAG.test(q)) return 'bag'; if (/\d{10,}/.test(q.replace(/(\d)[\s()./+-]+(?=\d)/g, '$1'))) return 'num'; return kufur(q) ? 'kem' : null; };
/** Ad geçer mi: küfür olmaz, köyün muhtarı ya da yöneticisi gibi görünülmez */
export const adBak = ad => { const q = ara(ad).trim(); if (!q) return null; if (!/^amina$/i.test(q) && sozBak(q)) return 'ad'; const d = tek(duz(kuc(q.toLocaleLowerCase('tr')))).replace(/[^\p{L}]/gu, ''), e = tek(duz(kuc(q.toLowerCase()))).replace(/[^\p{L}]/gu, ''); return /^(muhtar|yonetici|yonetim|admin|moderat|sistem$|destek$|sunucu$)/.test(d) || /^(admin|moderat|yonetici|sistem$)/.test(e) || d !== 'amina' && (kelime(d, 1) || kelime(e, 1)) ? 'ad' : null; };
export const SOZ_NE = { kem: 'Kem söz sahibinindir. Kimse duymadı.', bag: 'Köyde bağlantı paylaşılmaz. Kimse duymadı.', num: 'Telefon numarası paylaşılmaz. Kimse duymadı.', hiz: 'Biraz soluklan, sonra söyle.', ad: 'Bu ad köyde olmaz. Başka bir ad bul.', yaz: 'Bu yazı köyde asılmaz.' };
/** Hazır sözler: yalnız bunları duymak isteyen için de liste burada */
export const HAZIR = ['Selam!', 'Gel, birlikte gidelim', 'Takas edelim mi?', 'Buraya bakın', 'Sağ ol', 'Sonra görüşürüz'];
export const SIKAYET = { kufur: 'Küfür ve hakaret', rahat: 'Rahatsız ediyor', ad: 'Uygunsuz ad', hile: 'Hile' };
const onb = new Map(), hatir = (t, y, f) => { const k = t + y; let v = onb.get(k); if (v === undefined) { if (onb.size > 900) onb.clear(); onb.set(k, v = f(y) ? 1 : 0); } return v; }; // sonuç saklanır, her karede yeniden bakılmaz
/** Başkasının adı uygunsuzsa Adsız görünür, uygunsuz yazısı hiç görünmez */
export const adSuz = ad => { const a = String(ad || ''); return !a.trim() || hatir('a', a, adBak) ? 'Adsız' : a; }, yaziSuz = y => { const a = String(y || ''); return a && hatir('y', a, sozBak) ? '' : a; };
/** Art arda söz: sekiz saniyede dörtten çok ya da aynı sözün peş peşe üçüncüsü geçmez */
export const hizKur = (n = 4, sn = 8) => { let L = [], son = '', kac = 0; return (y, t = Date.now()) => { L = L.filter(q => t - q < sn * 1e3); kac = y === son ? kac + 1 : 0; son = y; if (L.length >= n || kac > 1 && t - (L.at(-1) || 0) < 3e4) return 'hiz'; L.push(t); return null; }; };
