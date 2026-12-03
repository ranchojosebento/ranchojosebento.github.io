// Gera papais/index.html. A chave vai só no link (#chave=...), nunca no repositório.
// Uso: RANCHO_CHAVE_PAIS=... RANCHO_TOKEN_PAIS=... node tools/build-papais.mjs
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { webcrypto as crypto } from 'node:crypto';
const raiz = new URL('..', import.meta.url);
const chave = process.env.RANCHO_CHAVE_PAIS, tokenPais = process.env.RANCHO_TOKEN_PAIS;
if (!chave || !tokenPais) { console.error('Defina RANCHO_CHAVE_PAIS e RANCHO_TOKEN_PAIS.'); process.exit(1); }
const app = await readFile(new URL('src/app.html', raiz), 'utf8');
const css = app.slice(app.indexOf('<style>') + 7, app.indexOf('</style>'));
const api = app.match(/api: '([^']*)'/)[1], token = app.match(/token: '([^']*)'/)[1];
let pag = await readFile(new URL('src/papais.html', raiz), 'utf8');
pag = pag.replace('/*CSS_DO_APP*/', css).replace('__API__', api).replace('__TOKEN__', token).replace('__TOKEN_PAIS__', tokenPais);
const ITER = 200000;
const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(chave), 'PBKDF2', false, ['deriveKey']);
const k = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: ITER, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, new TextEncoder().encode(pag)));
const b64 = u => Buffer.from(u).toString('base64');
const shell = await readFile(new URL('tools/shell-papais.html', raiz), 'utf8');
await mkdir(new URL('papais/', raiz), { recursive: true });
await writeFile(new URL('papais/index.html', raiz), shell.replace('__PAYLOAD__', JSON.stringify({ iter: ITER, salt: b64(salt), iv: b64(iv), ct: b64(ct) })));
console.log('papais/index.html gerado.');
