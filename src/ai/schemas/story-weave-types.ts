
/**
 * @fileOverview Zod schemas and TypeScript types for the AI Story Weave flow.
 */
import { z } from 'zod';

export const WeaveStoryInputSchema = z.object({
  projectId: z.string().describe("The ID of the project for which to weave a story."),
  projectName: z.string().describe("The name of the project."),
  maxOutputTokens: z.number().int().positive().optional().describe('Optional: The maximum number of tokens for the AI response.'),
  // modelId not typically part of this input as it's a complex, potentially multi-step flow
});
export type WeaveStoryInput = z.infer<typeof WeaveStoryInputSchema>;

export const WeaveStoryOutputSchema = z.object({
  wovenStoryPlaceholder: z.string().describe("A placeholder string indicating the story weave feature was called."),
});
export type WeaveStoryOutput = z.infer<typeof WeaveStoryOutputSchema>;
