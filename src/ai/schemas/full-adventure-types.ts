
/**
 * @fileOverview Zod schemas and TypeScript types for the AI Full Adventure Generation flow.
 */
import { z } from 'zod';
import { ChatMessageSchema } from '@/ai/schemas/chat-types';

const NpcInputForAdventureSchema = z.object({
  role: z.string().optional().describe("The NPC's role in the story (e.g., Ally, Villain)."),
  traits: z.string().optional().describe("Key personality traits of the NPC."),
  motivation: z.string().optional().describe("The NPC's primary motivation."),
  npcDetails: z.string().describe("The main AI-generated description, backstory, and relevant details of the NPC."),
});
export type NpcInputForAdventure = z.infer<typeof NpcInputForAdventureSchema>;

const ClueInputForAdventureSchema = z.object({
  title: z.string().describe("The title of the clue."),
  description: z.string().describe("A detailed description of the clue."),
  conclusion: z.string().optional().describe("What this clue might lead to or imply."),
});
export type ClueInputForAdventure = z.infer<typeof ClueInputForAdventureSchema>;

export const GenerateFullAdventureInputSchema = z.object({
  // From GenerateQuestOutput
  questTitle: z.string().describe("The main title of the quest."),
  questSummary: z.string().describe("A brief summary of the quest's overall plot."),
  adventureHooks: z.array(z.string()).describe("Ways to draw players into the quest."),
  possibleComplications: z.array(z.string()).describe("Potential twists or challenges that could arise."),
  questConclusion: z.string().describe("The intended outcome or resolution of the quest."),
  originalQuestClues: z.array(z.string()).optional().describe("Initial, high-level clues outlined during basic quest generation."),

  // From Brainstorming
  brainstormInitialIdea: z.string().optional().describe("The initial seed idea for the quest from the brainstorming phase."),
  brainstormConversationHistory: z.array(ChatMessageSchema).optional().describe("The collaborative chat history used to develop the quest idea."),

  // From S.I.R.R. Encounter Generator
  sirrEncounterFlowDetails: z.string().optional().describe("Text describing the structured S.I.R.R. encounter flow, detailing dynamic elements like shifts, impositions, raises, and resolves."),

  // From NPC Generator
  npcs: z.array(NpcInputForAdventureSchema).optional().describe("A list of key Non-Player Characters involved in the quest, including their roles, traits, motivations, and detailed descriptions."),

  // From Clue Web Builder
  detailedClues: z.array(ClueInputForAdventureSchema).optional().describe("A list of detailed clues from the clue web, including their descriptions and potential conclusions."),

  // Optional DM Notes
  dmNotes: z.string().optional().describe("Any additional notes, specific requests, or desired tone from the Dungeon Master for the full adventure write-up."),
  maxOutputTokens: z.number().int().positive().optional().describe('Optional: The maximum number of tokens for the AI response.'),
  // modelId is NOT part of this schema as full adventure generation likely uses a specific powerful model by default or via Genkit config
});
export type GenerateFullAdventureInput = z.infer<typeof GenerateFullAdventureInputSchema>;

export const GenerateFullAdventureOutputSchema = z.object({
  fullAdventureText: z.string().describe("A comprehensive, chronologically ordered adventure narrative in Markdown format, ready for a Dungeon Master to use. This should include scene descriptions, NPC interactions, challenges, clue placements, and progression towards the quest conclusion."),
});
export type GenerateFullAdventureOutput = z.infer<typeof GenerateFullAdventureOutputSchema>;
