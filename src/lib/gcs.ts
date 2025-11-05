import { Storage } from '@google-cloud/storage';

// Lazy initialization - only create storage when actually needed
function getStorage() {
  if (!process.env.GCS_BUCKET_NAME || !process.env.GCS_PROJECT_ID) {
    throw new Error('GCS is not configured. Please set up environment variables.');
  }

  const storage = new Storage({
    projectId: process.env.GCS_PROJECT_ID,
    keyFilename: process.env.GOOGLE_APPLICATION_CREDENTIALS,
  });

  return storage;
}

function getBucket() {
  const storage = getStorage();
  return storage.bucket(process.env.GCS_BUCKET_NAME!);
}

export interface UploadOptions {
  isPublic: boolean;
}

/**
 * Upload file to GCS with public or private access
 */
export async function uploadToGCS(
  file: Buffer,
  filename: string,
  mimetype: string,
  options: UploadOptions
): Promise<string> {
  const bucket = getBucket();
  
  // Create path based on visibility
  const folder = options.isPublic ? 'public' : 'private';
  const timestamp = Date.now();
  const path = `uploads/${folder}/${timestamp}-${filename}`;
  
  const blob = bucket.file(path);
  const blobStream = blob.createWriteStream({
    resumable: false,
    metadata: {
      contentType: mimetype,
    },
  });

  return new Promise((resolve, reject) => {
    blobStream.on('error', (err) => {
      reject(err);
    });

    blobStream.on('finish', async () => {
      try {
        if (options.isPublic) {
          // Make file publicly readable
          await blob.makePublic();
        }
        
        // Return public URL for both (private will use signed URLs later)
        const publicUrl = `https://storage.googleapis.com/${bucket.name}/${path}`;
        resolve(publicUrl);
      } catch (error) {
        reject(error);
      }
    });

    blobStream.end(file);
  });
}

/**
 * Generate a signed URL for private file access (valid for 15 minutes)
 */
export async function generateSignedUrl(fileUrl: string): Promise<string> {
  const bucket = getBucket();
  
  // Extract path from URL
  const bucketName = process.env.GCS_BUCKET_NAME!;
  const path = fileUrl.replace(`https://storage.googleapis.com/${bucketName}/`, '');
  
  const file = bucket.file(path);

  const [url] = await file.getSignedUrl({
    version: 'v4',
    action: 'read',
    expires: Date.now() + 15 * 60 * 1000, // 15 minutes
  });

  return url;
}