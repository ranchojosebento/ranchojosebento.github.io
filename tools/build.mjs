// Gera index.html: o conteúdo de src/app.html vai criptografado (AES-GCM),
// com a chave derivada da senha (PBKDF2-SHA256).
// Uso: RANCHO_SENHA=xxxx node tools/build.mjs
import { readFile, writeFile } from 'node:fs/promises';
import { webcrypto as crypto } from 'node:crypto';

const raiz = new URL('..', import.meta.url);
const senha = process.env.RANCHO_SENHA;
if (!senha) { console.error('Defina RANCHO_SENHA.'); process.exit(1); }

const ITER = 310000;
const app = await readFile(new URL('src/app.html', raiz), 'utf8');
const shell = await readFile(new URL('tools/shell.html', raiz), 'utf8');

const salt = crypto.getRandomValues(new Uint8Array(16));
const iv = crypto.getRandomValues(new Uint8Array(12));
const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(senha), 'PBKDF2', false, ['deriveKey']);
const chave = await crypto.subtle.deriveKey(
  { name: 'PBKDF2', salt, iterations: ITER, hash: 'SHA-256' },
  base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, chave, new TextEncoder().encode(app)));

const b64 = u => Buffer.from(u).toString('base64');
const payload = JSON.stringify({ iter: ITER, salt: b64(salt), iv: b64(iv), ct: b64(ct) });
await writeFile(new URL('index.html', raiz), shell.replace('__PAYLOAD__', payload));
console.log('index.html gerado (' + Math.round(payload.length / 1024) + ' KB criptografados).');
