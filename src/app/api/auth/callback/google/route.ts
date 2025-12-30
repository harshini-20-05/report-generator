
import {NextRequest, NextResponse} from 'next/server';
import {OAuth2Client} from 'google-auth-library';
import { cookies } from 'next/headers';

const TOKEN_COOKIE_NAME = 'google_auth_token';

function getOAuth2Client(): OAuth2Client {
  const clientId = process.env.GOOGLE_OAUTH_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_OAUTH_CLIENT_SECRET;
  const redirectUri = process.env.GOOGLE_OAUTH_REDIRECT_URI;

  if (!clientId || !clientSecret || !redirectUri) {
    throw new Error('Missing Google OAuth credentials in environment.');
  }
  return new OAuth2Client(clientId, clientSecret, redirectUri);
}

export async function GET(req: NextRequest) {
  console.log('🔁 [AUTH_CALLBACK] OAuth callback received.');

  const url = new URL(req.url);
  const code = url.searchParams.get('code');
  const error = url.searchParams.get('error');
  
  // The base URL to redirect back to the app's home page
  const appBaseUrl = new URL('/', req.url).toString();

  if (error) {
    console.error('❌ [AUTH_CALLBACK] Error from Google:', error);
    return NextResponse.redirect(`${appBaseUrl}?error=${encodeURIComponent(error)}`);
  }

  if (!code) {
    console.error('❌ [AUTH_CALLBACK] Missing authorization code.');
    return NextResponse.redirect(`${appBaseUrl}?error=Missing%20authorization%20code`);
  }

  try {
    console.log('🔐 [AUTH_CALLBACK] Exchanging authorization code for tokens...');
    const client = getOAuth2Client();
    const {tokens} = await client.getToken(code);
    
    if (!tokens.access_token) {
        throw new Error('Failed to retrieve access token from Google.');
    }
    
    console.log('✅ [AUTH_CALLBACK] Tokens received successfully.');
    console.log('   Access token present:', !!tokens.access_token);
    console.log('   Refresh token present:', !!tokens.refresh_token);

    const response = NextResponse.redirect(appBaseUrl, {status: 302});

    console.log('🍪 [AUTH_CALLBACK] Storing tokens in HttpOnly cookie...');
    response.cookies.set(TOKEN_COOKIE_NAME, JSON.stringify(tokens), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 30, // 30 days
      sameSite: 'lax',
    });
    console.log('✅ [AUTH_CALLBACK] Cookie set. Redirecting to app.');

    return response;
  } catch (err: any) {
    console.error('🔥 [AUTH_CALLBACK] Failed to exchange code for tokens:', err);
    const errorMessage = err.response?.data?.error_description || 'Authentication failed.';
    return NextResponse.redirect(`${appBaseUrl}?error=${encodeURIComponent(errorMessage)}`);
  }
}
