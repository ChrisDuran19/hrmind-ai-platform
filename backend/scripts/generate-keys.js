import crypto from 'crypto';

console.log('\n🔐 Generando claves de seguridad...\n');

// Generar JWT Secret
const jwtSecret = crypto.randomBytes(64).toString('hex');
console.log('JWT_SECRET:');
console.log(jwtSecret);

// Generar Encryption Key
const encryptionKey = crypto.randomBytes(32).toString('hex');
console.log('\nENCRYPTION_KEY:');
console.log(encryptionKey);

// Generar Session Secret
const sessionSecret = crypto.randomBytes(32).toString('hex');
console.log('\nSESSION_SECRET:');
console.log(sessionSecret);

console.log('\n✅ Copia estas claves en tu archivo .env\n');