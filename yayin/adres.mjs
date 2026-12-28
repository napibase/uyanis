// Oyunun yeni adresi: yayin/adres.json
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

export async function adresOku(kok) {
  const { adres } = JSON.parse(await readFile(join(kok, 'yayin/adres.json'), 'utf8'));
  if (!/^https:\/\/[a-z0-9.-]+\/$/.test(adres)) throw Error(`yayin/adres.json: adres "https://…/" biçiminde olmalı, şimdi "${adres}"`);
  return adres;
}
