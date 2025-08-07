
/**
 * @fileOverview Zod schemas and TypeScript types for the AI Clue Generator flow.
 *
 * - GenerateClueDetailsInputSchema, GenerateClueDetailsInput
 * - GenerateClueDetailsOutputSchema, GenerateClueDetailsOutput
 */
import {z} from 'zod';

export const GenerateClueDetailsInputSchema = z.object({
  clueStarterText: z.string().describe('The text of the selected clue starter or a user-provided initial title.'),
  clueCategory: z.string().optional().describe('The category of the clue starter, if applicable.'),
  questContext: z.object({
    genre: z.string().optional(),
    settingStyle: z.string().optional(),
    summary: z.string().optional().describe('A brief summary of the main quest storyline.')
  }).optional().describe('Optional context from the current quest being designed.'),
  existingClues: z.array(z.object({
    id: z.string(),
    title: z.string(),
  })).optional().describe('A list of already existing clues in the web, with their IDs and titles, for link suggestion.'),
  modelId: z.string().optional().describe('Optional: The specific Genkit model ID to use for text generation.'),
  maxOutputTokens: z.number().int().positive().optional().describe('Optional: The maximum number of tokens for the AI response.'),
});
export type GenerateClueDetailsInput = z.infer<typeof GenerateClueDetailsInputSchema>;

export const GenerateClueDetailsOutputSchema = z.object({
  generatedTitle: z.string().describe('A contextually relevant and engaging title for the clue.'),
  generatedDescription: z.string().describe('A detailed description for the clue, including how it might be found or its appearance.'),
  suggestedConclusion: z.string().optional().describe('What this clue might logically lead to or imply for the investigation.'),
  suggestedLinkedClueIDs: z.array(z.string()).optional().describe('An array of IDs of existing clues that this new clue could be linked to.'),
});
export type GenerateClueDetailsOutput = z.infer<typeof GenerateClueDetailsOutputSchema>;
