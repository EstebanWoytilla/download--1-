
/**
 * @fileOverview Zod schemas and TypeScript types for the AI Title Generator flow.
 */
import { z } from 'zod';
import { ChatMessageSchema } from '@/ai/schemas/chat-types';

export const GenerateTitleInputSchema = z.object({
  projectType: z.enum(['Side Quest', 'Main Quest', 'Campaign Arc', 'Act'])
    .describe('The type of project for which a title is being generated.'),
  currentTitle: z.string().optional().describe('The current title of the project, if any.'),
  currentSummary: z.string().optional().describe('The current summary of the project/quest.'),
  brainstormInitialIdea: z.string().optional().describe('The initial brainstorming idea for the quest.'),
  brainstormConversationHistory: z.array(ChatMessageSchema).optional().describe('The conversation history from brainstorming.'),
  hooks: z.array(z.string()).optional().describe('Adventure hooks for the quest.'),
  possibleComplications: z.array(z.string()).optional().describe('Possible complications in the quest.'),
  conclusion: z.string().optional().describe('The conclusion of the quest.'),
  clues: z.array(z.string()).optional().describe('Key clues in the quest or high-level plot points.'),
  parentCampaignSummary: z.string().optional().describe('If projectType is "Act", the summary of the parent campaign.'),
  actOrder: z.number().optional().describe('If projectType is "Act", the numerical order of the act (e.g., 1 for Act I).'),
  count: z.number().min(1).max(5).default(3).describe('Number of title suggestions to generate.'),
  maxOutputTokens: z.number().int().positive().optional().describe('Optional: The maximum number of tokens for the AI response.'),
  // modelId is not part of this schema
});
export type GenerateTitleInput = z.infer<typeof GenerateTitleInputSchema>;

export const GenerateTitleOutputSchema = z.object({
  suggestedTitles: z.array(z.string()).describe('A list of AI-generated title suggestions.'),
});
export type GenerateTitleOutput = z.infer<typeof GenerateTitleOutputSchema>;
