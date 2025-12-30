
import {NextResponse} from 'next/server';
import {OAuth2Client} from 'google-auth-library';

function getOAuth2Client(): OAuth2Client {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const redirectUri =
    process.env.NODE_ENV === 'production'
      ? process.env.GOOGLE_REDIRECT_URI
      : 'http://localhost:9003/api/auth/callback/google';

  if (!clientId || !clientSecret || !redirectUri) {
    throw new Error('Missing Google OAuth credentials in environment.');
  }

  return new OAuth2Client(clientId, clientSecret, redirectUri);
}

export async function GET() {
  const client = getOAuth2Client();

  const authUrl = client.generateAuthUrl({
    access_type: 'offline',
    scope: [
      'https://www.googleapis.com/auth/documents',
      'https://www.googleapis.com/auth/drive',
      'https://www.googleapis.com/auth/userinfo.profile',
    ],
    // A refresh token is only returned the first time a user grants consent.
    prompt: 'consent', 
  });

  return NextResponse.redirect(authUrl);
}
