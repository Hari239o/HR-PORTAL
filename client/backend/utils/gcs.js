const { Storage } = require('@google-cloud/storage');
const axios = require('axios');
const path = require('path');
const { randomUUID } = require('crypto');

const uuidv4 = randomUUID;
const storageOptions = {};
if (process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON) {
  try {
    storageOptions.credentials = JSON.parse(process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON);
  } catch (e) {
    console.error('Failed to parse GOOGLE_APPLICATION_CREDENTIALS_JSON');
  }
}
const storage = new Storage(storageOptions);
const BUCKET_NAME = process.env.GCS_BUCKET_NAME || 'geonixa-hrms-uploads';
const SUPABASE_BUCKET = process.env.SUPABASE_STORAGE_BUCKET || 'geonixa-uploads';

function getSupabaseConfig() {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || '').replace(/\/+$/, '');
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY || '';
  if (!url || !key) return null;
  return { url, key };
}

function supabaseHeaders(key, extra = {}) {
  return {
    Authorization: `Bearer ${key}`,
    apikey: key,
    ...extra,
  };
}

/**
 * Uploads a file buffer to Supabase Storage (if configured) or Google Cloud Storage
 * @param {Object} file - The file object from Multer (memoryStorage)
 * @param {string} folder - The destination folder in the bucket
 * @returns {Promise<string>} - Structured storage path (supabase://... or gcs://...)
 */
const uploadStreamToGCS = async (file, folder = 'general') => {
  if (!file) {
    throw new Error('No file provided for storage upload');
  }

  const ext = path.extname(file.originalname || '');
  const filename = `${folder}/${Date.now()}-${uuidv4()}${ext}`;
  const sb = getSupabaseConfig();

  if (sb) {
    const uploadUrl = `${sb.url}/storage/v1/object/${SUPABASE_BUCKET}/${filename}`;
    await axios.post(uploadUrl, file.buffer, {
      headers: supabaseHeaders(sb.key, {
        'Content-Type': file.mimetype || 'application/octet-stream',
        'x-upsert': 'true',
      }),
      maxBodyLength: Infinity,
      maxContentLength: Infinity,
    });
    return `supabase://${SUPABASE_BUCKET}/${filename}`;
  }

  return new Promise((resolve, reject) => {
    const bucket = storage.bucket(BUCKET_NAME);
    const blob = bucket.file(filename);

    const blobStream = blob.createWriteStream({
      resumable: false,
      contentType: file.mimetype,
    });

    blobStream.on('error', (err) => {
      console.error('Error during GCS stream upload:', err);
      reject(err);
    });

    blobStream.on('finish', () => {
      resolve(`gcs://${BUCKET_NAME}/${filename}`);
    });

    blobStream.end(file.buffer);
  });
};

/**
 * Generates a signed URL for secure file access
 * @param {string} filePath - The supabase:// or gcs:// formatted path
 * @param {number} expiresInMinutes - Expiration time
 * @returns {Promise<string>} - The signed URL
 */
const generateSignedUrl = async (filePath, expiresInMinutes = 60) => {
  if (!filePath) return filePath;

  if (filePath.startsWith('supabase://')) {
    const sb = getSupabaseConfig();
    if (!sb) return null;
    try {
      const withoutPrefix = filePath.replace('supabase://', '');
      const [bucketName, ...fileParts] = withoutPrefix.split('/');
      const filename = fileParts.join('/');
      const signUrl = `${sb.url}/storage/v1/object/sign/${bucketName}/${filename}`;
      const { data } = await axios.post(
        signUrl,
        { expiresIn: expiresInMinutes * 60 },
        { headers: supabaseHeaders(sb.key, { 'Content-Type': 'application/json' }) }
      );
      if (data && data.signedURL) {
        return data.signedURL.startsWith('http')
          ? data.signedURL
          : `${sb.url}/storage/v1${data.signedURL}`;
      }
      return null;
    } catch (error) {
      console.error('Error generating Supabase signed URL:', error.response?.data || error.message);
      return null;
    }
  }

  if (!filePath.startsWith('gcs://')) {
    return filePath;
  }

  try {
    const withoutPrefix = filePath.replace('gcs://', '');
    const [bucketName, ...fileParts] = withoutPrefix.split('/');
    const filename = fileParts.join('/');

    const options = {
      version: 'v4',
      action: 'read',
      expires: Date.now() + expiresInMinutes * 60 * 1000,
    };

    const [url] = await storage.bucket(bucketName).file(filename).getSignedUrl(options);
    return url;
  } catch (error) {
    console.error('Error generating signed URL:', error);
    return null;
  }
};

/**
 * Deletes a file from Supabase Storage or GCS
 * @param {string} filePath - The supabase:// or gcs:// formatted path
 */
const deleteFromGCS = async (filePath) => {
  if (!filePath) return;

  if (filePath.startsWith('supabase://')) {
    const sb = getSupabaseConfig();
    if (!sb) return;
    try {
      const withoutPrefix = filePath.replace('supabase://', '');
      const [bucketName, ...fileParts] = withoutPrefix.split('/');
      const filename = fileParts.join('/');
      await axios.delete(`${sb.url}/storage/v1/object/${bucketName}/${filename}`, {
        headers: supabaseHeaders(sb.key),
      });
    } catch (error) {
      console.error('Error deleting from Supabase Storage:', error.response?.data || error.message);
    }
    return;
  }

  if (!filePath.startsWith('gcs://')) return;

  try {
    const withoutPrefix = filePath.replace('gcs://', '');
    const [bucketName, ...fileParts] = withoutPrefix.split('/');
    const filename = fileParts.join('/');

    await storage.bucket(bucketName).file(filename).delete();
  } catch (error) {
    console.error('Error deleting from GCS:', error);
  }
};

module.exports = {
  storage,
  uploadStreamToGCS,
  generateSignedUrl,
  deleteFromGCS,
};
