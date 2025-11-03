import crypto from 'crypto';

const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY;
const IV_LENGTH = 16;
const ALGORITHM = 'aes-256-cbc';

// Validate encryption key
if (!ENCRYPTION_KEY) {
  console.error('❌ ENCRYPTION_KEY not found in environment variables');
  throw new Error('ENCRYPTION_KEY must be set in .env file');
}

if (ENCRYPTION_KEY.length !== 64) {
  console.error('❌ ENCRYPTION_KEY must be 64 characters (32 bytes in hex)');
  throw new Error('Invalid ENCRYPTION_KEY length. Generate with: node -e "console.log(require(\'crypto\').randomBytes(32).toString(\'hex\'))"');
}

/**
 * Encrypt sensitive data
 */
export function encrypt(text) {
  if (!text) return null;
  
  try {
    const iv = crypto.randomBytes(IV_LENGTH);
    const cipher = crypto.createCipheriv(
      ALGORITHM,
      Buffer.from(ENCRYPTION_KEY, 'hex'),
      iv
    );
    
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    return iv.toString('hex') + ':' + encrypted;
  } catch (error) {
    console.error('Encryption error:', error);
    throw new Error('Failed to encrypt data');
  }
}

/**
 * Decrypt sensitive data
 */
export function decrypt(text) {
  if (!text) return null;
  
  try {
    const parts = text.split(':');
    if (parts.length !== 2) {
      console.error('Invalid encrypted text format');
      return null;
    }
    
    const iv = Buffer.from(parts[0], 'hex');
    const encryptedText = parts[1];
    
    const decipher = crypto.createDecipheriv(
      ALGORITHM,
      Buffer.from(ENCRYPTION_KEY, 'hex'),
      iv
    );
    
    let decrypted = decipher.update(encryptedText, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
  } catch (error) {
    console.error('Decryption error:', error);
    return null;
  }
}

/**
 * Encrypt employee data
 */
export function encryptEmployeeData(employee) {
  return {
    ...employee,
    firstName: encrypt(employee.firstName),
    lastName: encrypt(employee.lastName),
    email: encrypt(employee.email),
    phone: employee.phone ? encrypt(employee.phone) : null
  };
}

/**
 * Decrypt employee data
 */
export function decryptEmployeeData(employee) {
  if (!employee) return null;
  
  return {
    ...employee,
    firstName: decrypt(employee.firstName),
    lastName: decrypt(employee.lastName),
    email: decrypt(employee.email),
    phone: employee.phone ? decrypt(employee.phone) : null
  };
}