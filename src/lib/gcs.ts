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

// Helper function to upload file
export async function uploadToGCS(
  file: Buffer,
  filename: string,
  mimetype: string
): Promise<string> {
  const bucket = getBucket(); // Initialize only when called
  
  const blob = bucket.file(`uploads/${Date.now()}-${filename}`);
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
      // Make the file public (optional)
      await blob.makePublic();
      
      // Get public URL
      const publicUrl = `https://storage.googleapis.com/${bucket.name}/${blob.name}`;
      resolve(publicUrl);
    });

    blobStream.end(file);
  });
}