require('dotenv').config();
const crypto = require('crypto');
const fs = require('fs');

let refreshToken;
if (process.env.OPD_REFRESH_TOKEN) {
    refreshToken = process.env.OPD_REFRESH_TOKEN;
    console.log('📥 Usando OPD_REFRESH_TOKEN de .env');
} else if (fs.existsSync('oauth-result.json')) {
    const data = JSON.parse(fs.readFileSync('oauth-result.json', 'utf8'));
    refreshToken = data.refresh_token;
    console.log('📥 Usando refresh_token de oauth-result.json');
} else {
    console.error('❌ No encontré OPD_REFRESH_TOKEN ni oauth-result.json');
    process.exit(1);
}

const encKey = process.env.TOKEN_ENC_KEY;
if (!encKey || encKey.length !== 64) {
    console.error('❌ TOKEN_ENC_KEY inválida o faltante (debe ser 64 hex chars)');
    process.exit(1);
}
const keyBuf = Buffer.from(encKey, 'hex');

function cifrar(texto) {
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv('aes-256-gcm', keyBuf, iv);
    const enc = Buffer.concat([cipher.update(texto, 'utf8'), cipher.final()]);
    const tag = cipher.getAuthTag();
    return iv.toString('hex') + ':' + tag.toString('hex') + ':' + enc.toString('hex');
}

const tokensIniciales = {
    access_token: '',
    refresh_token: refreshToken,
    expires_at: 0
};

const blob = cifrar(JSON.stringify(tokensIniciales));

console.log('');
console.log('=== COPIÁ ESTO Y PEGALO EN EL SQL (reemplazando VALOR) ===');
console.log('');
console.log('VALOR="' + blob + '"');
console.log('');
console.log('=== FIN ===');