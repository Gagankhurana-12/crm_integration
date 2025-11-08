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
