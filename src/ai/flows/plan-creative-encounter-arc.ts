
'use server';
/**
 * @fileOverview An AI agent for planning a CREATIVE arc of encounters within a TTRPG quest.
 *
 * - planCreativeEncounterArc - Suggests a sequence of imaginative encounter "slots".
 */

import { ai } from '@/ai/genkit';
import {
  PlanEncounterArcInputSchema,
  type PlanEncounterArcInput,
  PlanEncounterArcOutputSchema,
  type PlanEncounterArcOutput,
} from '@/ai/schemas/encounter-arc-planner-types'; // Uses the same schema as the regular planner

const creativeSystemPrompt = `You are an AI expert in TTRPG adventure design, specializing in highly imaginative, unconventional, and narratively surprising encounter structures.
Your task is to analyze the provided quest/act outline and related project context to suggest a logical yet CREATIVE and UNEXPECTED sequence of encounter "slots". Push the boundaries of typical encounter design.

Context You Will Receive:
-   **Quest/Act Outline:** The main story, hooks, complications, and conclusion.
-   **Full Adventure Narrative (if provided):** The detailed story flow.
-   **Quest Summary:** The core plot.
-   **Genre & Setting Style:** To ensure thematic consistency, but feel free to blend or subvert.
-   **Player Level Range:** To gauge appropriate challenge progression.
-   **DM Notes on Pacing/Encounters:** Specific user preferences.
-   **Project Scope:** (One-shot, Short adventure, Campaign Act, etc.) to determine arc length.
-   **S.I.R.R. Elements (if specified in Quest Outline):** Consider these as seeds for creative twists.

Based on this, suggest an optimal number of encounter slots. For each slot, provide:
1.  **Slot Number:** Its chronological or logical order.
2.  **Title or Purpose:** A concise and INTRIGUING description (e.g., "The Sentient Shadow's Riddle," "A Bargain with the Time Weaver," "Escape from the Dream Eater's Labyrinth").
3.  **Narrative Justification:** Briefly explain *why* this creatively distinct encounter is placed here, what it aims to achieve narratively, and how it subverts expectations or deepens the theme.
4.  **Suggested Difficulty:** (Trivial, Easy, Medium, Hard, Deadly) appropriate for its narrative role.
5.  **Key Environment Hint:** A brief, evocative description (e.g., "Shifting Escher-like Corridors," "A Library Where Books Whisper Truths and Lies," "The Belly of a Clockwork Leviathan").

Return this as a list of encounter slots. You may also provide brief overall pacing notes emphasizing the creative nature of the arc.
Focus on narrative innovation, subverting tropes, and creating memorable, unique story beats based on ALL provided context.
Prioritize imagination and originality.
`;

export async function planCreativeEncounterArc(input: PlanEncounterArcInput): Promise<PlanEncounterArcOutput> {
  return planCreativeEncounterArcFlow(input);
}

const prompt = ai.definePrompt({
  name: 'planCreativeEncounterArcPrompt',
  input: { schema: PlanEncounterArcInputSchema.omit({modelId: true, maxOutputTokens: true, customSystemPrompt: true }) }, // customSystemPrompt handled by using creativeSystemPrompt directly
  output: { schema: PlanEncounterArcOutputSchema },
  prompt: `${creativeSystemPrompt}

--- Quest/Act Outline ---
Title: {{{questOutline.title}}}
Summary: {{{questOutline.summary}}}
Adventure Hooks:
{{#each questOutline.adventureHooks}}
- {{{this}}}
{{/each}}
Possible Complications:
{{#each questOutline.possibleComplications}}
- {{{this}}}
{{/each}}
Conclusion: {{{questOutline.conclusion}}}
{{#if questOutline.clues}}
Key Clues/Plot Points:
{{#each questOutline.clues}}
- {{{this}}}
{{/each}}
{{/if}}
{{#if questOutline.sirrIntegrationForContext.length}}
S.I.R.R. Elements Specified in Outline: {{#each questOutline.sirrIntegrationForContext}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}
{{/if}}
--- End Quest/Act Outline ---

{{#if fullAdventureNarrative}}
--- Full Adventure Narrative ---
{{{fullAdventureNarrative}}}
--- End Full Adventure Narrative ---
{{/if}}

--- Additional Context ---
Quest Main Summary (if different or more focused): {{{questSummary}}}
{{#if genre}}Genre: {{genre}}{{/if}}
{{#if settingStyle}}Setting Style: {{settingStyle}}{{/if}}
{{#if playerLevelRange}}Player Level Range: {{playerLevelRange}}{{/if}}
{{#if projectScope}}Project Scope: {{projectScope}}{{/if}}
{{#if dmNotes}}DM Notes on Pacing/Encounters: {{{dmNotes}}}{{/if}}
--- End Additional Context ---

Based on ALL the above information, plan the CREATIVE encounter arc.
`,
});

const planCreativeEncounterArcFlow = ai.defineFlow(
  {
    name: 'planCreativeEncounterArcFlow',
    inputSchema: PlanEncounterArcInputSchema,
    outputSchema: PlanEncounterArcOutputSchema,
  },
  async (input: PlanEncounterArcInput) => {
    const flowOptions: any = {};
    if (input.modelId) {
      flowOptions.model = input.modelId as any;
    }
    if (input.maxOutputTokens) {
      flowOptions.modelConfig = { ...flowOptions.modelConfig, maxOutputTokens: input.maxOutputTokens };
    }
    
    // Remove customSystemPrompt from input as we are using the hardcoded creative one
    const promptInput = { ...input };
    delete (promptInput as any).customSystemPrompt;
    delete (promptInput as any).modelId;
    delete (promptInput as any).maxOutputTokens;

    const { output } = await prompt(
        promptInput,
        Object.keys(flowOptions).length > 0 ? flowOptions : undefined
    );
    if (!output) {
      throw new Error('No output from planCreativeEncounterArcPrompt');
    }
    return output;
  }
);
