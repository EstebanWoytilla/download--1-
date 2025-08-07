
/**
 * @fileOverview Zod schemas and TypeScript types for the AI Monster Field Suggestion flow.
 */
import { z } from 'zod';

export const GenerateMonsterFieldSuggestionInputSchema = z.object({
  fieldType: z.enum(['concept', 'role', 'environment', 'visualStyle', 'name'])
    .describe('The type of monster field for which a suggestion is needed.'),
  questSummary: z.string().optional()
    .describe('Optional: The summary of the current quest to provide context for the suggestion.'),
  existingMonsterDetails: z.object({
    monsterConcept: z.string().optional(),
    monsterRole: z.string().optional(),
    primaryEnvironment: z.string().optional(),
    visualStyle: z.string().optional(),
    description: z.string().optional(),
    size: z.string().optional(),
    creatureType: z.string().optional(),
    alignment: z.string().optional(),
    challengeRating: z.string().optional(),
    keyTraits: z.array(z.string()).optional(),
  }).optional().describe('Optional: Any details already filled in for the current monster concept.'),
  maxOutputTokens: z.number().int().positive().optional().describe('Optional: The maximum number of tokens for the AI response.'),
  // modelId is not part of this schema, usually uses the page's default or Monster Generator's default
});
export type GenerateMonsterFieldSuggestionInput = z.infer<typeof GenerateMonsterFieldSuggestionInputSchema>;

export const GenerateMonsterFieldSuggestionOutputSchema = z.object({
  suggestion: z.string().describe('The AI-generated suggestion for the specified field.'),
});
export type GenerateMonsterFieldSuggestionOutput = z.infer<typeof GenerateMonsterFieldSuggestionOutputSchema>;
