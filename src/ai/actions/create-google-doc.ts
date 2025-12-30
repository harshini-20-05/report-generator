'use server';

import {googleDocsCreatorTool} from '@/ai/tools/google-docs-creator';
import {z} from 'zod';

const CreateGoogleDocInputSchema = z.object({
  title: z.string(),
  content: z.string(),
});

type CreateGoogleDocInput = z.infer<typeof CreateGoogleDocInputSchema>;

export async function createGoogleDoc(input: CreateGoogleDocInput) {
  try {
    const result = await googleDocsCreatorTool(input);
    return {url: result.url};
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'An unknown error occurred.';
    console.error('Error creating Google Doc:', error);
    return {error: message};
  }
}

    