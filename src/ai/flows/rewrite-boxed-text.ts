
'use server';

/**
 * @fileOverview An AI agent that rewrites boxed text for pacing and tone.
 *
 * - rewriteBoxedText - A function that rewrites boxed text.
 * - RewriteBoxedTextInput - The input type for the rewriteBoxedText function.
 * - RewriteBoxedTextOutput - The return type for the rewriteBoxedText function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';

const RewriteBoxedTextInputSchema = z.object({
  boxedText: z
    .string()
    .describe('The original boxed text to be rewritten.'),
  desiredTone: z.string().describe('The desired tone for the rewritten text.'),
  desiredPacing: z.string().describe('The desired pacing for the rewritten text.'),
  maxOutputTokens: z.number().int().positive().optional().describe('Optional: The maximum number of tokens for the AI response.'),
  // modelId not typically needed for such a specific utility, relies on default
});
export type RewriteBoxedTextInput = z.infer<typeof RewriteBoxedTextInputSchema>;

const RewriteBoxedTextOutputSchema = z.object({
  rewrittenText: z.string().describe('The rewritten boxed text.'),
});
export type RewriteBoxedTextOutput = z.infer<typeof RewriteBoxedTextOutputSchema>;

export async function rewriteBoxedText(input: RewriteBoxedTextInput): Promise<RewriteBoxedTextOutput> {
  return rewriteBoxedTextFlow(input);
}

const prompt = ai.definePrompt({
  name: 'rewriteBoxedTextPrompt',
  input: {schema: RewriteBoxedTextInputSchema.omit({maxOutputTokens: true})}, // modelId not in schema
  output: {schema: RewriteBoxedTextOutputSchema},
  prompt: `You are an expert DM assistant, skilled at rewriting boxed text to match a specific tone and pacing.

You will receive the original boxed text, the desired tone, and the desired pacing.
Your goal is to rewrite the boxed text to better fit the specified tone and pacing.

Original Boxed Text: {{{boxedText}}}
Desired Tone: {{{desiredTone}}}
Desired Pacing: {{{desiredPacing}}}

Rewritten Boxed Text:`,
});

const rewriteBoxedTextFlow = ai.defineFlow(
  {
    name: 'rewriteBoxedTextFlow',
    inputSchema: RewriteBoxedTextInputSchema,
    outputSchema: RewriteBoxedTextOutputSchema,
  },
  async input => {
    const flowOptions: any = {};
    if (input.maxOutputTokens) {
      flowOptions.modelConfig = { maxOutputTokens: input.maxOutputTokens };
    }
    // modelId not relevant here

    const promptInput = { ...input };
    delete (promptInput as any).maxOutputTokens;
    
    const {output} = await prompt(
        promptInput,
        Object.keys(flowOptions).length > 0 ? flowOptions : undefined
    );
    return output!;
  }
);
