
'use server';
/**
 * @fileOverview An AI agent for generating a full, chronological TTRPG adventure narrative.
 *
 * - generateFullAdventure - A function that handles the full adventure generation process.
 * - GenerateFullAdventureInput - The input type for the generateFullAdventure function.
 * - GenerateFullAdventureOutput - The return type for the generateFullAdventure function.
 */

import {ai} from '@/ai/genkit';
import {
    GenerateFullAdventureInputSchema,
    type GenerateFullAdventureInput,
    GenerateFullAdventureOutputSchema,
    type GenerateFullAdventureOutput
} from '@/ai/schemas/full-adventure-types';

export async function generateFullAdventure(input: GenerateFullAdventureInput): Promise<GenerateFullAdventureOutput> {
  return generateFullAdventureFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateFullAdventurePrompt',
  input: {schema: GenerateFullAdventureInputSchema.omit({maxOutputTokens: true})}, // modelId also omitted as it's not in schema
  output: {schema: GenerateFullAdventureOutputSchema},
  prompt: `You are an expert Dungeon Master and creative writer, tasked with crafting a complete, ready-to-run TTRPG adventure module.
You will be provided with various components of a quest: an outline (title, summary, hooks, complications, conclusion, original clues), brainstorming context (initial idea and conversation), S.I.R.R. encounter flow details, key NPC descriptions, detailed clues from a clue web, and optional DM notes.

Your goal is to synthesize ALL these elements into a rich, chronological, and engaging adventure narrative. The output should be in Markdown format.

Quest Title: {{{questTitle}}}
Quest Summary: {{{questSummary}}}

--- Core Quest Outline ---
Adventure Hooks:
{{#each adventureHooks}}
- {{{this}}}
{{/each}}

Possible Complications:
{{#each possibleComplications}}
- {{{this}}}
{{/each}}

{{#if originalQuestClues}}
Original High-Level Clues (from quest outline):
{{#each originalQuestClues}}
- {{{this}}}
{{/each}}
{{/if}}

Intended Quest Conclusion: {{{questConclusion}}}
--- End of Core Quest Outline ---

{{#if brainstormInitialIdea}}
--- Brainstorming Context ---
Initial Idea: {{{brainstormInitialIdea}}}
{{#if brainstormConversationHistory}}
Conversation History:
{{#each brainstormConversationHistory}}
{{this.role}}: {{this.content}}
{{/each}}
{{/if}}
--- End of Brainstorming Context ---
{{/if}}

{{#if sirrEncounterFlowDetails}}
--- S.I.R.R. Encounter Dynamics ---
{{{sirrEncounterFlowDetails}}}
--- End of S.I.R.R. Encounter Dynamics ---
{{/if}}

{{#if npcs}}
--- Key NPCs ---
{{#each npcs}}
NPC:
  Role: {{this.role}}
  Traits: {{this.traits}}
  Motivation: {{this.motivation}}
  Details: {{this.npcDetails}}
---
{{/each}}
--- End of Key NPCs ---
{{/if}}

{{#if detailedClues}}
--- Detailed Clues (from Clue Web) ---
{{#each detailedClues}}
Clue: "{{this.title}}"
  Description: {{this.description}}
  {{#if this.conclusion}}Leads To: {{this.conclusion}}{{/if}}
---
{{/each}}
--- End of Detailed Clues ---
{{/if}}

{{#if dmNotes}}
--- DM Notes & Preferences ---
{{{dmNotes}}}
--- End of DM Notes & Preferences ---
{{/if}}

--- Task ---
Based on ALL the information provided above, write a comprehensive, chronological adventure narrative. Structure it logically for a DM to run. Include:
1.  **Introduction:** Set the scene, introduce the initial situation, and detail how players might get involved using the Adventure Hooks.
2.  **Progression:** Detail key scenes, locations, and encounters in a logical flow. Describe environments.
3.  **NPC Integration:** Show how and when key NPCs interact with the players or the plot. Refer to their motivations and traits.
4.  **Clue Placement & Discovery:** Integrate the "Detailed Clues" and "Original Quest Clues." Describe how players might find them and what they might deduce. Ensure clues logically lead players through the adventure.
5.  **Encounter Implementation:** Weave in the S.I.R.R. dynamics if provided. Describe combat, social, or puzzle encounters.
6.  **Complications:** Introduce the "Possible Complications" at appropriate moments to create tension or choices.
7.  **Pacing and Flow:** Ensure the adventure flows well from one part to the next.
8.  **Resolution:** Build towards the "Intended Quest Conclusion," offering guidance on how it might play out.

The entire output should be a single Markdown string in the "fullAdventureText" field. Be descriptive, evocative, and provide clear guidance for the DM.
Organize the adventure with clear headings (e.g., using Markdown #, ##, ###) for different sections, scenes, or locations.
Break down complex encounters or investigations into manageable parts.
Provide boxed text suggestions for key descriptions or NPC dialogue where appropriate.
Acknowledge and incorporate the DM's notes or style preferences if provided.
Ensure the narrative is coherent and all provided elements are used meaningfully.
Generate a substantial and detailed adventure.
`,
});

const generateFullAdventureFlow = ai.defineFlow(
  {
    name: 'generateFullAdventureFlow',
    inputSchema: GenerateFullAdventureInputSchema,
    outputSchema: GenerateFullAdventureOutputSchema,
  },
  async input => {
    const flowOptions: any = {};
    // This flow generally benefits from a powerful model, so modelId is less likely to be overridden frequently.
    // However, maxOutputTokens might still be useful.
    if (input.maxOutputTokens) {
      flowOptions.modelConfig = { maxOutputTokens: input.maxOutputTokens };
    }

    // Prepare prompt input by removing fields not used in the template
    const promptInput = { ...input };
    delete (promptInput as any).maxOutputTokens;
    // modelId is not even in GenerateFullAdventureInputSchema

    const {output} = await prompt(
        promptInput,
        Object.keys(flowOptions).length > 0 ? flowOptions : undefined
    );

    if (!output) {
      throw new Error('No output from generateFullAdventurePrompt');
    }
    return output;
  }
);
