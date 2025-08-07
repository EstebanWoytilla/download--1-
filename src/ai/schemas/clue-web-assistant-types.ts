
/**
 * @fileOverview Zod schemas and TypeScript types for the Clue Web Builder AI Assistant.
 * This AI helps users design robust mysteries by applying principles like the Three Clue Rule.
 */
import { z } from 'zod';

export const ClueWebAssistantInputSchema = z.object({
  questContext: z.object({
    summary: z.string().optional().describe('A brief summary of the main quest storyline.'),
    genre: z.string().optional().describe('The genre of the quest.'),
    settingStyle: z.string().optional().describe('The setting style of the quest.'),
  }).optional().describe('Overall context of the quest the mystery is part of.'),

  userAction: z.enum([
    'DEFINED_CONCLUSION',
    'ADDED_CLUE_TO_CONCLUSION', // Generic, might refine later if specific counts matter more
    'CONCLUSION_HAS_FEW_CLUES', // Triggered when a conclusion has < 3 clues
    'REQUESTED_CLUE_SUGGESTIONS_FOR_CONCLUSION',
    'ADDED_RED_HERRING',
    'GENERAL_ADVICE_REQUESTED', // For generic help
  ]).describe('The specific action the user took or context for which advice is sought.'),

  currentConclusionText: z.string().optional().describe('The text of the conclusion node currently in focus or being edited.'),
  currentClueText: z.string().optional().describe('The text of the clue node currently in focus or being edited.'),
  linkedCluesCountForCurrentConclusion: z.number().int().optional().describe('Number of clues currently linked to the "currentConclusionText", if applicable.'),
  existingCluesForConclusion: z.array(z.string()).optional().describe('A list of existing clue texts for the "currentConclusionText" when requesting new suggestions.'),

  customSystemPromptOverride: z.string().optional().describe('Optional: A full system prompt to override the default for specialized advice scenarios.'),
  modelId: z.string().optional().describe('Optional: The specific Genkit model ID to use for text generation.'),
  maxOutputTokens: z.number().int().positive().optional().describe('Optional: The maximum number of tokens for the AI response.'),
});
export type ClueWebAssistantInput = z.infer<typeof ClueWebAssistantInputSchema>;

export const ClueWebAssistantOutputSchema = z.object({
  aiAdvice: z.string().describe('The contextual advice or suggestion provided by the AI assistant to help the user build their clue web.'),
});
export type ClueWebAssistantOutput = z.infer<typeof ClueWebAssistantOutputSchema>;
