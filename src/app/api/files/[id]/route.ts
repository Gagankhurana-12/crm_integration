// import { NextRequest, NextResponse } from 'next/server';
// import { getServerSession } from 'next-auth';
// import { authOptions } from '@/lib/auth';
// import { generateSignedUrl } from '@/lib/gcs';
// import { prisma } from '@/lib/prisma';

// export async function GET(
//   req: NextRequest,
//   { params }: { params: Promise<{ id: string }> } // Changed: params is now a Promise
// ) {
//   try {
//     // Check authentication
//     const session = await getServerSession(authOptions);
//     if (!session || !session.user) {
//       return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
//     }

//     // Await params to get the id
//     const { id } = await params; // NEW: Await params

//     const file = await prisma.file.findUnique({
//       where: { id }, // Now using the awaited id
//     });

//     if (!file) {
//       return NextResponse.json({ error: 'File not found' }, { status: 404 });
//     }

//     if (file.userId !== session.user.id) {
//       return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
//     }

//     // If public, return direct URL
//     if (file.isPublic) {
//       return NextResponse.json({
//         url: file.url,
//         type: 'public',
//       });
//     }

//     // Generate signed URL for private files
//     const signedUrl = await generateSignedUrl(file.url);

//     return NextResponse.json({
//       url: signedUrl,
//       type: 'private',
//       expiresIn: 15 * 60, // 15 minutes in seconds
//     });
//   } catch (error) {
//     console.error('Error generating file URL:', error);
//     return NextResponse.json(
//       { error: 'Failed to generate file URL' },
//       { status: 500 }
//     );
//   }
// }

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { generateSignedUrl } from '@/lib/gcs';
import { prisma } from '@/lib/prisma';
import logger from '@/lib/logger'; // ✅ use centralized logger

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> } // params is Promise
) {
  try {
    // 🔹 Auth check
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      logger.warn('Unauthorized access attempt');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // 🔹 Resolve params
    const { id } = await params;
    logger.info(`Fetching file with id: ${id}`);

    // 🔹 Fetch file
    const file = await prisma.file.findUnique({ where: { id } });

    if (!file) {
      logger.warn(`File not found: ${id}`);
      return NextResponse.json({ error: 'File not found' }, { status: 404 });
    }

    // 🔹 Verify ownership
    if (file.userId !== session.user.id) {
      logger.warn(`Forbidden: user ${session.user.id} tried to access file ${id}`);
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // 🔹 Handle public file
    if (file.isPublic) {
      logger.info(`Serving public file: ${id}`);
      return NextResponse.json({
        url: file.url,
        type: 'public',
      });
    }

    // 🔹 Private file → generate signed URL
    const signedUrl = await generateSignedUrl(file.url);
    logger.info(`Generated signed URL for file: ${id}`);

    return NextResponse.json({
      url: signedUrl,
      type: 'private',
      expiresIn: 15 * 60, // 15 minutes
    });
  } catch (error: any) {
    logger.error({ err: error }, 'Error generating file URL');
    return NextResponse.json(
      { error: 'Failed to generate file URL' },
      { status: 500 }
    );
  }
}
