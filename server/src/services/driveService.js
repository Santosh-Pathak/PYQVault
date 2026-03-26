const { getDriveClient } = require('../config/googleDrive');

const driveService = {
  async uploadFile(buffer, fileName, mimeType) {
    const drive = getDriveClient();
    if (!drive) {
      throw new Error('Google Drive not configured');
    }

    const folderId = process.env.GOOGLE_DRIVE_FOLDER_ID;
    if (!folderId) {
      throw new Error('Google Drive folder ID not configured');
    }

    const fileMetadata = {
      name: fileName,
      parents: [folderId]
    };

    const media = {
      mimeType: mimeType,
      body: require('stream').Readable.from(buffer)
    const { Readable } = require('stream');
    const media = {
      mimeType: mimeType,
      body: Readable.from(buffer)
    };

    try {
      const response = await drive.files.create({
        resource: fileMetadata,
        media: media,
        fields: 'id, name, size, mimeType, webContentLink, webViewLink'
      });

      const fileId = response.data.id;

      await drive.permissions.create({
        fileId: fileId,
        requestBody: {
          role: 'reader',
          type: 'anyone'
        }
      });

      return {
        fileId,
        driveLink: `https://drive.google.com/file/d/${fileId}/view`,
        webContentLink: response.data.webContentLink,
        name: response.data.name,
        size: parseInt(response.data.size) || 0
      };
    } catch (error) {
      console.error('Drive upload error:', error.message);
      throw new Error(`Failed to upload file: ${error.message}`);
    }
  },

  async deleteFile(fileId) {
    const drive = getDriveClient();
    if (!drive) {
      throw new Error('Google Drive not configured');
    }

    try {
      await drive.files.delete({ fileId });
      return true;
    } catch (error) {
      if (error.code === 404) {
        console.warn(`File ${fileId} not found in Drive`);
        return true;
      }
      console.error('Drive delete error:', error.message);
      throw new Error(`Failed to delete file: ${error.message}`);
    }
  },

  async getFileMetadata(fileId) {
    const drive = getDriveClient();
    if (!drive) {
      throw new Error('Google Drive not configured');
    }

    try {
      const response = await drive.files.get({
        fileId,
        fields: 'id, name, size, mimeType, createdTime, modifiedTime'
      });

      return {
        id: response.data.id,
        name: response.data.name,
        size: parseInt(response.data.size) || 0,
        mimeType: response.data.mimeType,
        createdTime: response.data.createdTime,
        modifiedTime: response.data.modifiedTime
      };
    } catch (error) {
      console.error('Drive metadata error:', error.message);
      throw new Error(`Failed to get file metadata: ${error.message}`);
    }
  }
};

module.exports = driveService;
