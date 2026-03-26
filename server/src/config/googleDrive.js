const { google } = require('googleapis');

let driveClient = null;

const initializeGoogleDrive = () => {
  try {
    const keyFile = process.env.GOOGLE_SERVICE_ACCOUNT_KEY_FILE;
    
    if (!keyFile) {
      console.warn('Google Drive service account key file not configured');
      return null;
    }

    const auth = new google.auth.GoogleAuth({
      keyFile: keyFile,
      scopes: ['https://www.googleapis.com/auth/drive']
    });

    driveClient = google.drive({ version: 'v3', auth });
    console.log('Google Drive client initialized');
    return driveClient;
  } catch (error) {
    console.error('Failed to initialize Google Drive:', error.message);
    return null;
  }
};

const getDriveClient = () => {
  if (!driveClient) {
    return initializeGoogleDrive();
  }
  return driveClient;
};

module.exports = { initializeGoogleDrive, getDriveClient };
