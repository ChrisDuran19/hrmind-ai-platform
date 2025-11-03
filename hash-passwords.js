const bcrypt = require('bcrypt');

const passwords = {
  'admin@aiconnection.com': 'Admin@2025!Secure',
  'testing@aiconnection.com': 'Testing#2025$QA',
  'tester@aiconnection.com': 'Tester*2025&Pass'
};

async function generateHashes() {
  for (const [email, password] of Object.entries(passwords)) {
    const hash = await bcrypt.hash(password, 10);
    console.log(`${email}: ${hash}`);
  }
}

generateHashes();