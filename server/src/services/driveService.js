const { getDriveClient } = require('../config/googleDrive');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const getApiPublicUrl = () => {
  // Used for local fallback driveLink generation so the frontend can iframe the PDF.
  // Example: http://localhost:5001
  return process.env.API_PUBLIC_URL || `http://localhost:${process.env.PORT || 5000}`;
};

const getUploadsDir = () => path.resolve(__dirname, '../../uploads');

const uploadFileLocal = async (buffer, fileId) => {
  const uploadsDir = getUploadsDir();
  fs.mkdirSync(uploadsDir, { recursive: true });

  const filePath = path.join(uploadsDir, `${fileId}.pdf`);
  fs.writeFileSync(filePath, buffer);

  return {
    fileId,
    // This is a local-serving URL (see `server/src/app.js` route `/api/files/:fileId`)
    driveLink: `${getApiPublicUrl()}/api/files/${fileId}`,
    size: buffer.length
  };
};

const deleteFileLocal = async (fileId) => {
  const filePath = path.join(getUploadsDir(), `${fileId}.pdf`);
  try {
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    return true;
  } catch (error) {
    throw new Error(`Failed to delete local file: ${error.message}`);
  }
};

const getFileMetadataLocal = async (fileId) => {
  const filePath = path.join(getUploadsDir(), `${fileId}.pdf`);
  if (!fs.existsSync(filePath)) throw new Error('File not found');

  const stat = fs.statSync(filePath);
  return {
    id: fileId,
    name: fileId,
    size: stat.size,
    mimeType: 'application/pdf',
    createdTime: stat.birthtime,
    modifiedTime: stat.mtime
  };
};

const driveService = {
  async uploadFile(buffer, fileName, mimeType) {
    const drive = getDriveClient();
    const folderId = process.env.GOOGLE_DRIVE_FOLDER_ID;

    // Fallback mode: if Google Drive isn't configured, store files locally.
    if (!drive || !folderId) {
      const fileId = crypto.randomUUID();
      const localMeta = await uploadFileLocal(buffer, fileId);
      return { ...localMeta, name: fileName, mimeType };
    }

    const fileMetadata = {
      name: fileName,
      parents: [folderId]
    };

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
      return deleteFileLocal(fileId);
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
      return getFileMetadataLocal(fileId);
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
