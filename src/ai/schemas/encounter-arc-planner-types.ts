
/**
 * @fileOverview Zod schemas and TypeScript types for the AI Encounter Arc Planner flow.
 */
import { z } from 'zod';
import type { GenerateQuestOutput } from '@/ai/flows/generate-quest'; 

export const PlanEncounterArcInputSchema = z.object({
  questOutline: z.custom<GenerateQuestOutput>().describe("The full generated quest/act outline, including title, summary, hooks, complications, conclusion, etc."),
  questSummary: z.string().describe("The main summary of the quest or act."),
  fullAdventureNarrative: z.string().optional().describe("The full adventure narrative text, if available, to provide deeper context for encounter placement."),
  genre: z.string().optional().describe("The genre of the quest (e.g., High Fantasy, Horror)."),
  settingStyle: z.string().optional().describe("The setting style (e.g., Urban, Wilderness)."),
  playerLevelRange: z.string().optional().describe("The intended player level range (e.g., 1-5)."),
  dmNotes: z.string().optional().describe("Any overall DM notes regarding pacing or desired encounter types/frequency for the adventure."),
  projectScope: z.enum(['Side Quest', 'Main Quest', 'Campaign Arc']).optional().describe("The intended scope or length of this quest/act/campaign."),
  customSystemPrompt: z.string().optional().describe("Optional override for the default system prompt of this planner AI."),
  modelId: z.string().optional().describe('Optional: The specific Genkit model ID to use for text generation.'),
  maxOutputTokens: z.number().int().positive().optional().describe('Optional: The maximum number of tokens for the AI response.'),
});
export type PlanEncounterArcInput = z.infer<typeof PlanEncounterArcInputSchema>;

export const EncounterSlotSchema = z.object({
  slotNumber: z.number().describe("The suggested order of this encounter in the arc."),
  titleOrPurpose: z.string().describe("A brief title or purpose for this encounter slot (e.g., 'Guardian at the Tomb Entrance', 'Negotiating with the Oracle')."),
  narrativeJustification: z.string().describe("A short explanation of why an encounter fits here in the story and what it aims to achieve."),
  suggestedDifficulty: z.enum(['Trivial', 'Easy', 'Medium', 'Hard', 'Deadly']).describe("The suggested difficulty for this encounter based on its narrative purpose."),
  suggestedEnvironment: z.string().describe("A keyword or brief description of the environment for this encounter (e.g., 'Forest Path', 'Decrepit Shrine', 'Boss's Inner Sanctum').")
});
export type EncounterSlot = z.infer<typeof EncounterSlotSchema>;

export const PlanEncounterArcOutputSchema = z.object({
  suggestedEncounterSlots: z.array(EncounterSlotSchema).describe("A list of suggested encounter slots, ordered chronologically or by narrative flow."),
  overallPacingNotes: z.string().optional().describe("General notes from the AI about the pacing or structure of the suggested encounter arc.")
});
export type PlanEncounterArcOutput = z.infer<typeof PlanEncounterArcOutputSchema>;

