import { google } from 'googleapis';
import dotenv from 'dotenv';
import { Readable } from 'stream';

dotenv.config();

// OAuth2 configuration with new credentials
const auth = new google.auth.OAuth2(
  process.env.DRIVE_CLIENT_ID,
  process.env.DRIVE_CLIENT_SECRET,
  'http://localhost:5000/oauth2callback'
);

// Set refresh token
auth.setCredentials({
  refresh_token: process.env.DRIVE_REFRESH_TOKEN,
});

const drive = google.drive({ version: 'v3', auth });

// Convert buffer to stream for Google Drive
function bufferToStream(buffer) {
  const readable = new Readable();
  readable._read = () => {};
  readable.push(buffer);
  readable.push(null);
  return readable;
}

export const uploadProjectToDrive = async (fileBuffer, filename, projectName) => {
  try {
    console.log('📤 Uploading to Google Drive...');
    console.log('📁 Filename:', filename);
    console.log('📦 Project:', projectName);
    console.log('📊 File size:', fileBuffer.length, 'bytes');

    if (!fileBuffer || fileBuffer.length === 0) {
      throw new Error('File buffer is empty');
    }

    if (!process.env.DRIVE_ROOT_FOLDER_ID) {
      throw new Error('DRIVE_ROOT_FOLDER_ID is not set in .env');
    }

    // Convert buffer to stream
    const stream = bufferToStream(fileBuffer);

    const fileMetadata = {
      name: `${projectName}_${filename}`,
      parents: [process.env.DRIVE_ROOT_FOLDER_ID],
    };
    
    const media = {
      mimeType: 'application/zip',
      body: stream,
    };

    const response = await drive.files.create({
      resource: fileMetadata,
      media: media,
      fields: 'id, webViewLink, name',
    });

    console.log('✅ Upload successful!');
    console.log('📄 File Name:', response.data.name);
    console.log('🆔 File ID:', response.data.id);
    
    return {
      fileId: response.data.id,
      downloadUrl: response.data.webViewLink || `https://drive.google.com/file/d/${response.data.id}/view`,
    };
  } catch (error) {
    console.error('❌ Drive upload error:', error.message);
    if (error.response) {
      console.error('📝 Error details:', JSON.stringify(error.response.data, null, 2));
    }
    throw new Error(`Google Drive upload failed: ${error.message}`);
  }
};

export const deleteProjectFromDrive = async (fileId) => {
  try {
    await drive.files.delete({
      fileId: fileId,
    });
    console.log('🗑️ File deleted from Drive:', fileId);
    return { success: true };
  } catch (error) {
    console.error('Drive delete error:', error);
    throw error;
  }
};

// Function to test Google Drive connection
export const testDriveConnection = async () => {
  try {
    const response = await drive.files.list({
      pageSize: 1,
      fields: 'files(id, name)',
    });
    console.log('✅ Google Drive connection successful!');
    console.log('📁 Test file:', response.data.files[0]?.name || 'No files found');
    return true;
  } catch (error) {
    console.error('❌ Google Drive connection failed:', error.message);
    return false;
  }
};