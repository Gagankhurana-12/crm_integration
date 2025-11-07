// import { NextRequest, NextResponse } from 'next/server';
// import { getServerSession } from 'next-auth';
// import { authOptions } from '@/lib/auth';
// import { uploadToGCS } from '@/lib/gcs';
// import { prisma } from '@/lib/prisma';

// export async function POST(req: NextRequest) {
//   try {
//     // Check authentication
//     const session = await getServerSession(authOptions);
//     if (!session || !session.user) {
//       return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
//     }

//     // Get form data
//     const formData = await req.formData();
//     const file = formData.get('file') as File;
//     const isPublic = formData.get('isPublic') === 'true'; // NEW: Get visibility

//     if (!file) {
//       return NextResponse.json({ error: 'No file provided' }, { status: 400 });
//     }

//     // Validate file size (10MB limit)
//     const maxSize = 10 * 1024 * 1024; // 10MB
//     if (file.size > maxSize) {
//       return NextResponse.json(
//         { error: 'File size exceeds 10MB limit' },
//         { status: 400 }
//       );
//     }

//     // Convert file to buffer
//     const bytes = await file.arrayBuffer();
//     const buffer = Buffer.from(bytes);

//     // Upload to GCS
//     let fileUrl: string;
//     try {
//       fileUrl = await uploadToGCS(buffer, file.name, file.type, { isPublic }); // Pass isPublic
//     } catch (gcsError: any) {
//       console.error('GCS upload error:', gcsError);
//       return NextResponse.json(
//         { error: 'GCS is not configured. Please set environment variables at runtime.' },
//         { status: 500 }
//       );
//     }

//     // Save file info to database
//     const uploadedFile = await prisma.file.create({
//       data: {
//         filename: file.name,
//         originalName: file.name,
//         mimetype: file.type,
//         size: file.size,
//         url: fileUrl,
//         isPublic: isPublic, // NEW: Save visibility
//         userId: session.user.id,
//       },
//     });

//     return NextResponse.json({
//       success: true,
//       file: uploadedFile,
//     });
//   } catch (error) {
//     console.error('Upload error:', error);
//     return NextResponse.json(
//       { error: 'Failed to upload file' },
//       { status: 500 }
//     );
//   }
// }

// // Get user's uploaded files
// export async function GET(req: NextRequest) {
//   try {
//     const session = await getServerSession(authOptions);
//     if (!session || !session.user) {
//       return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
//     }

//     const files = await prisma.file.findMany({
//       where: {
//         userId: session.user.id,
//       },
//       orderBy: {
//         createdAt: 'desc',
//       },
//     });

//     return NextResponse.json({ files });
//   } catch (error) {
//     console.error('Error fetching files:', error);
//     return NextResponse.json(
//       { error: 'Failed to fetch files' },
//       { status: 500 }
//     );
//   }
// }
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { uploadToGCS } from '@/lib/gcs';
import { prisma } from '@/lib/prisma';
import logger from '@/lib/logger'; // ✅ centralized structured logger

export async function POST(req: NextRequest) {
  try {
    // 🔹 Check authentication
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      logger.warn('Unauthorized upload attempt');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // 🔹 Get form data
    const formData = await req.formData();
    const file = formData.get('file') as File;
    const isPublic = formData.get('isPublic') === 'true';

    if (!file) {
      logger.warn('No file provided in upload request');
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    // 🔹 Validate file size (10MB)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      logger.warn(
        { size: file.size, name: file.name },
        'File size exceeds 10MB limit'
      );
      return NextResponse.json(
        { error: 'File size exceeds 10MB limit' },
        { status: 400 }
      );
    }

    // 🔹 Convert to buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // 🔹 Upload to GCS
    let fileUrl: string;
    try {
      logger.info(
        { filename: file.name, isPublic },
        'Uploading file to GCS...'
      );
      fileUrl = await uploadToGCS(buffer, file.name, file.type, { isPublic });
      logger.info({ fileUrl }, 'File uploaded successfully to GCS');
    } catch (gcsError: any) {
      logger.error({ err: gcsError }, 'GCS upload error');
      return NextResponse.json(
        {
          error:
            'GCS is not configured. Please set environment variables at runtime.',
        },
        { status: 500 }
      );
    }

    // 🔹 Save file metadata to DB
    const uploadedFile = await prisma.file.create({
      data: {
        filename: file.name,
        originalName: file.name,
        mimetype: file.type,
        size: file.size,
        url: fileUrl,
        isPublic,
        userId: session.user.id,
      },
    });

    logger.info(
      { userId: session.user.id, fileId: uploadedFile.id },
      'File metadata saved to database'
    );

    return NextResponse.json({
      success: true,
      file: uploadedFile,
    });
  } catch (error: any) {
    logger.error({ err: error }, 'Upload error');
    return NextResponse.json(
      { error: 'Failed to upload file' },
      { status: 500 }
    );
  }
}

// 🔹 Fetch user’s uploaded files
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      logger.warn('Unauthorized attempt to list files');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const files = await prisma.file.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: 'desc' },
    });

    logger.info(
      { userId: session.user.id, fileCount: files.length },
      'Fetched user files successfully'
    );

    return NextResponse.json({ files });
  } catch (error: any) {
    logger.error({ err: error }, 'Error fetching files');
    return NextResponse.json(
      { error: 'Failed to fetch files' },
      { status: 500 }
    );
  }
}
