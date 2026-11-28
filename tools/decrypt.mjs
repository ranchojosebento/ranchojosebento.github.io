// Recupera src/app.html a partir do index.html publicado.
// Uso: RANCHO_SENHA=xxxx node tools/decrypt.mjs
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { webcrypto as crypto } from 'node:crypto';

const raiz = new URL('..', import.meta.url);
const senha = process.env.RANCHO_SENHA;
if (!senha) { console.error('Defina RANCHO_SENHA.'); process.exit(1); }

const html = await readFile(new URL('index.html', raiz), 'utf8');
const json = html.match(/<script id="dados" type="application\/json">([\s\S]*?)<\/script>/)[1];
const d = JSON.parse(json);
const u = s => Uint8Array.from(Buffer.from(s, 'base64'));
const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(senha), 'PBKDF2', false, ['deriveKey']);
const chave = await crypto.subtle.deriveKey(
  { name: 'PBKDF2', salt: u(d.salt), iterations: d.iter, hash: 'SHA-256' },
  base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
const claro = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u(d.iv) }, chave, u(d.ct));
await mkdir(new URL('src/', raiz), { recursive: true });
await writeFile(new URL('src/app.html', raiz), new TextDecoder().decode(claro));
console.log('src/app.html recuperado.');
