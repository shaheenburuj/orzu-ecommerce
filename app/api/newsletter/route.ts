import { NextRequest, NextResponse } from 'next/server';
import { newsletterSchema } from '@/lib/validations';
import { NewsletterRepository } from '@/lib/repositories';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email } = body;

    const parsed = newsletterSchema.safeParse({ email });
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: 'Invalid email' },
        { status: 400 },
      );
    }

    await NewsletterRepository.subscribe(parsed.data.email);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    if (error?.message?.includes('UNIQUE')) {
      return NextResponse.json({
        success: true,
        message: 'Already subscribed',
      });
    }
    return NextResponse.json(
      { success: false, error: 'Something went wrong' },
      { status: 500 },
    );
  }
}
