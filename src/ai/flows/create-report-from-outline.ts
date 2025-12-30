'use server';

/**
 * @fileOverview This file defines a Genkit flow that creates a report from an outline.
 *
 * It exports:
 *   - createReportFromOutline: The function to trigger the report generation flow.
 *   - CreateReportFromOutlineInput: The type definition for the input to the flow.
 *   - CreateReportFromOutlineOutput: The type definition for the output of the flow.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';

const CreateReportFromOutlineInputSchema = z.object({
  outline: z
    .string()
    .describe('The outline of the report, including sections and sub-sections.'),
});

export type CreateReportFromOutlineInput = z.infer<
  typeof CreateReportFromOutlineInputSchema
>;

const CreateReportFromOutlineOutputSchema = z.object({
  reportContent: z
    .string()
    .describe('The generated content of the report in markdown format.'),
});

export type CreateReportFromOutlineOutput = z.infer<
  typeof CreateReportFromOutlineOutputSchema
>;

export async function createReportFromOutline(
  input: CreateReportFromOutlineInput
): Promise<CreateReportFromOutlineOutput> {
  return createReportFromOutlineFlow(input);
}

const createReportFromOutlinePrompt = ai.definePrompt({
  name: 'createReportFromOutlinePrompt',
  input: {schema: CreateReportFromOutlineInputSchema},
  output: {schema: CreateReportFromOutlineOutputSchema},
  model: 'googleai/gemini-2.5-flash',
  prompt: `You are an AI assistant specialized in generating comprehensive reports from outlines.
  Based on the following outline, generate a full report. Use appropriate headings and paragraphs.
  The output should be in markdown format.

  Outline:
  {{outline}}
  `,
});

const createReportFromOutlineFlow = ai.defineFlow(
  {
    name: 'createReportFromOutlineFlow',
    inputSchema: CreateReportFromOutlineInputSchema,
    outputSchema: CreateReportFromOutlineOutputSchema,
  },
  async ({outline}) => {
    const {output} = await createReportFromOutlinePrompt({outline});
    return {reportContent: output!.reportContent};
  }
);
