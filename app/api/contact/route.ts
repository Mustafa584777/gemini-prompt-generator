import { NextRequest, NextResponse } from 'next/server';
import { CANONICAL_ORIGIN } from '@/lib/site-config';

interface ContactPayload {
  name?: unknown;
  email?: unknown;
  subject?: unknown;
  message?: unknown;
  website?: unknown; // Honeypot field
}

// Kept strictly server-side so the recipient address is never exposed to browsers.
const DEFAULT_RECIPIENT = 'denobr6ri@gmail.com';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function sanitizeHeaderLine(value: string, maxLen: number): string {
  return value.replace(/[\r\n]+/g, ' ').trim().slice(0, maxLen);
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function POST(req: NextRequest) {
  let body: ContactPayload;
  try {
    body = (await req.json()) as ContactPayload;
  } catch {
    return NextResponse.json({ error: 'Invalid request format.' }, { status: 400 });
  }

  // Silently accept honeypot bot submissions without dispatching email
  if (typeof body.website === 'string' && body.website.trim().length > 0) {
    return NextResponse.json({ ok: true });
  }

  const name = typeof body.name === 'string' ? sanitizeHeaderLine(body.name, 100) : '';
  const email = typeof body.email === 'string' ? sanitizeHeaderLine(body.email, 160) : '';
  const subject =
    typeof body.subject === 'string' ? sanitizeHeaderLine(body.subject, 160) : '';
  const message =
    typeof body.message === 'string' ? body.message.trim().slice(0, 3000) : '';

  if (name.length < 2) {
    return NextResponse.json(
      { error: 'Please enter your name (at least 2 characters).' },
      { status: 400 },
    );
  }

  if (!EMAIL_REGEX.test(email)) {
    return NextResponse.json(
      { error: 'Please enter a valid email address so we can reply.' },
      { status: 400 },
    );
  }

  if (subject.length < 2) {
    return NextResponse.json(
      { error: 'Please enter a short subject line.' },
      { status: 400 },
    );
  }

  if (message.length < 10) {
    return NextResponse.json(
      { error: 'Please enter a message of at least 10 characters.' },
      { status: 400 },
    );
  }

  const recipient = process.env.CONTACT_RECIPIENT_EMAIL?.trim() || DEFAULT_RECIPIENT;
  const resendApiKey = process.env.RESEND_API_KEY?.trim();

  try {
    // Primary path when RESEND_API_KEY is provided in environment secrets
    if (resendApiKey) {
      const fromAddress =
        process.env.CONTACT_FROM_EMAIL?.trim() ||
        'Gemini Prompt Generator <onboarding@resend.dev>';

      const resendRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromAddress,
          to: [recipient],
          reply_to: email,
          subject: `[Contact] ${subject}`,
          text: `Name: ${name}\nEmail: ${email}\nSubject: ${subject}\n\n${message}`,
          html: `<p><strong>Name:</strong> ${escapeHtml(name)}</p>
<p><strong>Email:</strong> ${escapeHtml(email)}</p>
<p><strong>Subject:</strong> ${escapeHtml(subject)}</p>
<p><strong>Message:</strong></p>
<p style="white-space:pre-wrap">${escapeHtml(message)}</p>`,
        }),
      });

      if (resendRes.ok) {
        return NextResponse.json({ ok: true });
      }

      return NextResponse.json(
        { error: 'Unable to deliver your message right now. Please try again shortly.' },
        { status: 502 },
      );
    }

    // Default edge-compatible delivery via FormSubmit REST API (recipient stays hidden server-side)
    const formSubmitRes = await fetch(
      `https://formsubmit.co/ajax/${encodeURIComponent(recipient)}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Origin: CANONICAL_ORIGIN,
          Referer: `${CANONICAL_ORIGIN}/contact`,
        },
        body: JSON.stringify({
          name,
          email,
          _replyto: email,
          _subject: `[Gemini Prompt Generator] ${subject}`,
          message,
          _captcha: 'false',
          _template: 'table',
        }),
      },
    );

    if (formSubmitRes.ok) {
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json(
      { error: 'Could not send your message right now. Please try again later.' },
      { status: 502 },
    );
  } catch {
    return NextResponse.json(
      { error: 'Temporary connection issue while sending your message. Please try again.' },
      { status: 502 },
    );
  }
}
