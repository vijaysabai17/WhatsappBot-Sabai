import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const credsPath = path.resolve(__dirname, '../credentials/service-account.json');

try {
  const creds = JSON.parse(fs.readFileSync(credsPath, 'utf8'));

  console.log('='.repeat(60));
  console.log('Google Cloud Service Account Check');
  console.log('='.repeat(60));
  console.log('✓ Project ID:', creds.project_id);
  console.log('✓ Client Email:', creds.client_email);
  console.log('✓ Private Key exists:', creds.private_key ? 'Yes' : 'No');
  console.log('✓ Private Key ID:', creds.private_key_id ? 'Valid' : 'Missing');
  console.log('✓ Auth URI:', creds.auth_uri);
  console.log('✓ Token URI:', creds.token_uri);
  console.log('='.repeat(60));

  if (!creds.private_key) {
    console.error('\n❌ ERROR: Private key is missing from credentials file!');
    process.exit(1);
  }

  // Check if private key format is correct
  if (!creds.private_key.includes('BEGIN PRIVATE KEY')) {
    console.error('\n❌ ERROR: Private key format is invalid!');
    process.exit(1);
  }

  console.log('\n✅ Credentials file looks valid!\n');
  console.log('Next step: Make sure you shared the Google Sheet with:');
  console.log('   ', creds.client_email);
  console.log('\nGo to your sheet and click Share, then add this email.');

} catch (err) {
  console.error('❌ Error reading credentials:', err.message);
  process.exit(1);
}
