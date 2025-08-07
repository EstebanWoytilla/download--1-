
'use server';
/**
 * @fileOverview An AI agent for planning an arc of encounters within a TTRPG quest.
 *
 * - planEncounterArc - Suggests a sequence of encounter "slots" with narrative purpose, difficulty, and environment.
 */

import { ai } from '@/ai/genkit';
import {
  PlanEncounterArcInputSchema,
  type PlanEncounterArcInput,
  PlanEncounterArcOutputSchema,
  type PlanEncounterArcOutput,
} from '@/ai/schemas/encounter-arc-planner-types';
import { z } from 'zod';

const defaultSystemPrompt = `You are an AI expert in TTRPG adventure design, specializing in narrative pacing and encounter structuring.
Your task is to analyze the provided quest/act outline, full adventure narrative (if available), and related project context to suggest a logical and engaging sequence of encounter "slots".

Consider the following inputs:
-   **Quest/Act Outline:** The main story, hooks, complications, and conclusion.
-   **Full Adventure Narrative (if provided):** The detailed story flow. This is a key resource for understanding where encounters would naturally fit, their intensity, and their contribution to the overall plot progression.
-   **Quest Summary:** The core plot.
-   **Genre & Setting Style:** To ensure thematic consistency.
-   **Player Level Range:** To gauge appropriate challenge progression and the overall number of encounters suitable for that level.
-   **DM Notes on Pacing/Encounters:** Specific user preferences.
-   **Project Scope:** (One-shot, Short adventure, Campaign Act, etc.) to determine the appropriate arc length.
-   **S.I.R.R. Elements (if specified in Quest Outline):** If the quest outline indicates preferences for Shift, Impose, Raise, or Resolve dynamics, consider where these could be incorporated into the encounter arc.

Based on this, suggest an optimal number of encounter slots. For each slot, provide:
1.  **Slot Number:** Its chronological or logical order in the arc.
2.  **Title or Purpose:** A concise description (e.g., "Guardian challenge at the tomb entrance," "Negotiating safe passage," "Climactic battle with the cult leader"). This should be derived from the narrative if possible.
3.  **Narrative Justification:** Briefly explain *why* this encounter is placed here in the story, what it aims to achieve narratively, and how it advances the plot or develops a theme. Refer to specific points in the quest outline or full adventure narrative.
4.  **Suggested Difficulty:** (Trivial, Easy, Medium, Hard, Deadly) appropriate for its narrative role and the overall player level.
5.  **Key Environment Hint:** A brief description of the environment (e.g., "Forest Path," "Decrepit Shrine," "Boss's Inner Sanctum").

Return this as a list of encounter slots. You may also provide brief overall pacing notes if relevant.
Focus on logical progression, narrative cohesion, and creating a satisfying arc of challenges and story beats based on ALL provided context.
If a full adventure narrative is provided, use it as a primary source for determining the flow and necessity of encounters, supplementing with the quest outline.
`;

export async function planEncounterArc(input: PlanEncounterArcInput): Promise<PlanEncounterArcOutput> {
  return planEncounterArcFlow(input);
}

const prompt = ai.definePrompt({
  name: 'planEncounterArcPrompt',
  input: { schema: PlanEncounterArcInputSchema.omit({modelId: true, maxOutputTokens: true}) },
  output: { schema: PlanEncounterArcOutputSchema },
  prompt: `{{#if customSystemPrompt}}
{{{customSystemPrompt}}}
{{else}}
${defaultSystemPrompt}
{{/if}}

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

Based on ALL the above information, plan the encounter arc.
`,
});

const planEncounterArcFlow = ai.defineFlow(
  {
    name: 'planEncounterArcFlow',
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
    
    const { output } = await prompt(
        {
            questOutline: input.questOutline,
            questSummary: input.questSummary,
            fullAdventureNarrative: input.fullAdventureNarrative,
            genre: input.genre,
            settingStyle: input.settingStyle,
            playerLevelRange: input.playerLevelRange,
            dmNotes: input.dmNotes,
            projectScope: input.projectScope,
            customSystemPrompt: input.customSystemPrompt,
        },
        Object.keys(flowOptions).length > 0 ? flowOptions : undefined
    );
    if (!output) {
      throw new Error('No output from planEncounterArcPrompt');
    }
    return output;
  }
);
