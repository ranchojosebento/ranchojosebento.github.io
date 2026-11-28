# Rancho

Contagem regressiva de família, protegida por senha.

- `index.html` é a página publicada. O conteúdo vai criptografado (AES-GCM, chave derivada da senha com PBKDF2).
- O código-fonte legível (`src/app.html`) não vai para o repositório.

## Atualizar

1. Recuperar o fonte: `RANCHO_SENHA=... node tools/decrypt.mjs`
2. Editar `src/app.html` (a data prevista fica em `CONFIG.dpp`).
3. Gerar de novo: `RANCHO_SENHA=... node tools/build.mjs`
4. Fazer commit de `index.html`.
