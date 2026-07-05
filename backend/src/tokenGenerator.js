import { google } from 'googleapis';
import readline from 'readline';
import dotenv from 'dotenv';
import fs from 'fs';

dotenv.config();

const SCOPES = ['https://www.googleapis.com/auth/drive.file'];

const oAuth2Client = new google.auth.OAuth2(
  process.env.DRIVE_CLIENT_ID,
  process.env.DRIVE_CLIENT_SECRET,
  'http://localhost:5000/oauth2callback'
);

const authUrl = oAuth2Client.generateAuthUrl({
  access_type: 'offline',
  scope: SCOPES,
  prompt: 'consent', // ✅ IMPORTANT - Refresh token ke liye
});

console.log('\n🔑 Open this URL in your browser:');
console.log(authUrl);
console.log('\n✅ Login with your Google account');
console.log('📝 Give permission to access Google Drive');
console.log('\n📋 After allowing, copy the code from the URL');
console.log('Example: http://localhost:5000/oauth2callback?code=4/0...\n');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

rl.question('Enter the code: ', async (code) => {
  try {
    const { tokens } = await oAuth2Client.getToken(code);
    
    if (!tokens.refresh_token) {
      console.error('❌ No refresh token received! Make sure to use prompt: consent');
      rl.close();
      return;
    }
    
    console.log('\n✅ Refresh Token:', tokens.refresh_token);
    console.log('\n📝 Add this to your .env file:');
    console.log(`DRIVE_REFRESH_TOKEN=${tokens.refresh_token}`);
    
    // Save token to file
    fs.writeFileSync('token.json', JSON.stringify(tokens, null, 2));
    console.log('\n💾 Token saved to token.json');
    
    rl.close();
  } catch (error) {
    console.error('❌ Error getting token:', error.message);
    if (error.response) {
      console.error('📝 Error details:', error.response.data);
    }
    rl.close();
  }
});