import { ai } from '@/ai/genkit';
import { google } from 'googleapis';
import { z } from 'zod';
import { OAuth2Client } from 'google-auth-library';
import { cookies } from 'next/headers';

const FOLDER_ID = '1SC_QeyDouQMFZjyUI0f8x7osMwer5bv_';
const TOKEN_COOKIE_NAME = 'google_auth_token';

/* ===================================================== */
/* ================= OAUTH CLIENT ====================== */
/* ===================================================== */
function getOAuth2Client(): OAuth2Client {
  console.log('🔧 [OAUTH] Initializing OAuth2 client');

  const clientId = process.env.GOOGLE_OAUTH_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_OAUTH_CLIENT_SECRET;
  const redirectUri =
    process.env.NODE_ENV === 'production'
      ? process.env.GOOGLE_OAUTH_REDIRECT_URI
      : 'http://localhost:9003/api/auth/callback/google';

  console.log('🔍 [OAUTH] ENV CHECK');
  console.log('   CLIENT_ID present:', !!clientId);
  console.log('   CLIENT_SECRET present:', !!clientSecret);
  console.log('   REDIRECT_URI:', redirectUri);

  if (!clientId || !clientSecret || !redirectUri) {
    throw new Error(
      'Missing OAuth env vars. Required: GOOGLE_OAUTH_CLIENT_ID, GOOGLE_OAUTH_CLIENT_SECRET, GOOGLE_OAUTH_REDIRECT_URI'
    );
  }

  return new OAuth2Client(clientId, clientSecret, redirectUri);
}

/* ===================================================== */
/* =================== TOOL ============================= */
/* ===================================================== */
export const googleDocsCreatorTool = ai.defineTool(
  {
    name: 'googleDocsCreator',
    description: 'Creates a Google Doc using OAuth user identity',
    inputSchema: z.object({
      title: z.string(),
      content: z.string(),
    }),
    outputSchema: z.object({
      url: z.string().optional(),
      authUrl: z.string().optional(),
    }),
  },
  async ({ title, content }) => {
    console.log('\n==============================');
    console.log('🔵 START googleDocsCreator (OAuth)');
    console.log('==============================');
    console.log('📄 Title:', title);
    console.log('📝 Content length:', content.length);
    console.log('📁 Target folder:', FOLDER_ID);

    /* ===================================================== */
    /* ============ COOKIE ACCESS (FIXED) ================== */
    /* ===================================================== */
    console.log('\n🍪 STEP 1 — Reading cookies (App Router safe)');
    const cookieStore = await cookies(); // ✅ FIX
    const tokenCookie = cookieStore.get(TOKEN_COOKIE_NAME);

    if (!tokenCookie) {
      console.log('⚠️ [AUTH] No OAuth token cookie found');
      console.log('➡️ Redirecting user to /api/auth/google');
      return { authUrl: '/api/auth/google' };
    }

    console.log('✅ [AUTH] OAuth token cookie found');

    let tokens: any;
    try {
      tokens = JSON.parse(tokenCookie.value);
      console.log('🔑 [AUTH] Token keys present:', Object.keys(tokens));
      console.log('   access_token present:', !!tokens.access_token);
      console.log('   refresh_token present:', !!tokens.refresh_token);
      console.log('   expiry_date:', tokens.expiry_date);
    } catch (err) {
      console.error('❌ [AUTH] Failed to parse token cookie');
      cookieStore.delete(TOKEN_COOKIE_NAME);
      return { authUrl: '/api/auth/google' };
    }

    try {
      /* ===================================================== */
      /* ============ OAUTH CLIENT =========================== */
      /* ===================================================== */
      console.log('\n🔐 STEP 2 — Setting OAuth credentials');
      const client = getOAuth2Client();
      client.setCredentials(tokens);

      console.log('✅ [OAUTH] Credentials set on client');

      /* ===================================================== */
      /* ============ INIT GOOGLE APIS ======================= */
      /* ===================================================== */
      console.log('\n🔌 STEP 3 — Initializing Google APIs');
      const docs = google.docs({ version: 'v1', auth: client });
      const drive = google.drive({ version: 'v3', auth: client });

      console.log('✅ [API] Docs & Drive clients initialized');

      /* ===================================================== */
      /* ============ CREATE DOC ============================= */
      /* ===================================================== */
      console.log('\n📄 STEP 4 — Docs API: create document');
      const createRes = await docs.documents.create({
        requestBody: { title },
      });

      const documentId = createRes.data.documentId;
      if (!documentId) {
        throw new Error('Docs API returned null documentId');
      }

      console.log('✅ [DOCS] Document created');
      console.log('📎 Document ID:', documentId);

      /* ===================================================== */
      /* ============ MOVE TO FOLDER ========================= */
      /* ===================================================== */
      console.log('\n📁 STEP 5 — Drive API: move document to folder');
      await drive.files.update({
        fileId: documentId,
        addParents: FOLDER_ID,
        removeParents: 'root',
      });

      console.log('✅ [DRIVE] Document moved to folder');

      /* ===================================================== */
      /* ============ INSERT CONTENT ========================= */
      /* ===================================================== */
      console.log('\n✏️ STEP 6 — Docs API: insert content');
      await docs.documents.batchUpdate({
        documentId,
        requestBody: {
          requests: [
            {
              insertText: {
                location: { index: 1 },
                text: content,
              },
            },
          ],
        },
      });

      console.log('✅ [DOCS] Content inserted successfully');

      /* ===================================================== */
      /* ============ SUCCESS ================================ */
      /* ===================================================== */
      const docUrl = `https://docs.google.com/document/d/${documentId}/edit`;
      console.log('\n🟢 SUCCESS — Google Doc created');
      console.log('🔗 URL:', docUrl);

      return { url: docUrl };

    } catch (err: any) {
      console.log('\n🔥 ERROR during OAuth doc creation');

      if (err?.response?.data?.error === 'invalid_grant') {
        console.log('⚠️ [AUTH] Invalid grant detected');
        console.log('➡️ Clearing cookie and forcing re-auth');
        cookieStore.delete(TOKEN_COOKIE_NAME);
        return { authUrl: '/api/auth/google' };
      }

      console.error('❌ Error message:', err.message);
      console.error('❌ Full error object:', JSON.stringify(err, null, 2));

      throw new Error(`Failed to create Google Doc: ${err.message}`);
    }
  }
);
