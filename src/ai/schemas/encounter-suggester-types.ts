
/**
 * @fileOverview Zod schemas and TypeScript types for the AI Encounter Monster Suggester flow.
 */
import { z } from 'zod';

export const EncounterMonsterSuggestionInputSchema = z.object({
  encounterDifficulty: z.enum(['Trivial', 'Easy', 'Medium', 'Hard', 'Deadly'])
    .describe('The desired difficulty of the encounter.'),
  encounterEnvironment: z.string()
    .describe('A description of the encounter environment (e.g., "Dark Forest Clearing", "Ancient Tomb").'),
  encounterDescription: z.string().optional()
    .describe('A brief overview or description of the encounter itself.'),
  questSummary: z.string().optional()
    .describe('The summary of the main quest this encounter is part of, for thematic context.'),
  existingProjectMonsterNames: z.array(z.string()).optional()
    .describe('A list of names of monsters already created for this project, to encourage their use.'),
  averagePartyLevel: z.number().min(1).max(20).optional().default(5)
    .describe('The average level of the player characters.'),
  partySize: z.number().min(1).max(8).optional().default(4)
    .describe('The number of player characters in the party.'),
  targetMonsterCount: z.number().min(1).max(10).optional().default(3)
    .describe('The desired number of distinct monster types or groups to suggest for the encounter.'),
  modelId: z.string().optional().describe('Optional: The specific Genkit model ID to use for text generation.'),
  maxOutputTokens: z.number().int().positive().optional().describe('Optional: The maximum number of tokens for the AI response.'),
});
export type EncounterMonsterSuggestionInput = z.infer<typeof EncounterMonsterSuggestionInputSchema>;

export const SuggestedMonsterSchema = z.object({
  name: z.string().describe('The name of the suggested monster (e.g., "Goblin Archer", "Young Green Dragon", "Swarm of Rats").'),
  role: z.string().optional().describe('The suggested role of this monster in the encounter (e.g., "Skirmisher", "Brute", "Controller", "Minion").'),
  count: z.number().min(1).optional().default(1).describe('Suggested number of this type of monster.'),
  crEstimate: z.string().optional().describe('A rough CR estimate for this type of monster in this context (e.g., "CR 1/2", "CR 5").'),
  reasoning: z.string().optional().describe('A brief explanation for why this monster is a good fit for the encounter.'),
});
export type SuggestedMonster = z.infer<typeof SuggestedMonsterSchema>;

export const EncounterMonsterSuggestionOutputSchema = z.object({
  suggestedMonsters: z.array(SuggestedMonsterSchema)
    .describe('A list of monster suggestions for the encounter.'),
  overallEncounterNotes: z.string().optional()
    .describe('General advice, notes, or alternative ideas for the encounter composition or tactics.'),
});
export type EncounterMonsterSuggestionOutput = z.infer<typeof EncounterMonsterSuggestionOutputSchema>;

