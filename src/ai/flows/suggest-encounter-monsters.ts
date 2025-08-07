
'use server';
/**
 * @fileOverview An AI agent for suggesting monster compositions for TTRPG encounters.
 *
 * - suggestMonstersForEncounter - Suggests monsters based on difficulty, environment, and context.
 */

import { ai } from '@/ai/genkit';
import {
  EncounterMonsterSuggestionInputSchema,
  type EncounterMonsterSuggestionInput,
  EncounterMonsterSuggestionOutputSchema,
  type EncounterMonsterSuggestionOutput,
} from '@/ai/schemas/encounter-suggester-types';
import { z } from 'zod'; 

export async function suggestMonstersForEncounter(input: EncounterMonsterSuggestionInput): Promise<EncounterMonsterSuggestionOutput> {
  return suggestEncounterMonstersFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestEncounterMonstersPrompt',
  input: { schema: EncounterMonsterSuggestionInputSchema.omit({modelId: true, maxOutputTokens: true}) },
  output: { schema: EncounterMonsterSuggestionOutputSchema },
  prompt: `You are an expert D&D 5e Dungeon Master and encounter designer.
Your task is to suggest a thematic and balanced group of monsters for an encounter based on the provided details.
Prioritize suggesting monsters that fit the D&D 5e system and typical fantasy settings.

Encounter Details:
- Desired Difficulty: {{encounterDifficulty}}
- Environment: "{{encounterEnvironment}}"
{{#if encounterDescription}}- Encounter Overview: "{{encounterDescription}}"{{/if}}
{{#if questSummary}}- Overarching Quest Summary: "{{questSummary}}"{{/if}}
- Average Party Level: {{averagePartyLevel}}
- Party Size: {{partySize}}
- Target Number of Monster Types/Groups to Suggest: {{targetMonsterCount}}

{{#if existingProjectMonsterNames}}
The DM has already created the following monsters for this project. Consider if any of these would fit this encounter:
{{#each existingProjectMonsterNames}}
- {{{this}}}
{{/each}}
If you suggest using one of these existing monsters, please state its name exactly as provided.
{{/if}}

Based on the above, provide a list of 'suggestedMonsters'. For each suggestion:
- 'name': Be specific (e.g., "Orc War Chief," "3 Goblins with Shortbows," "Ancient Red Dragon Wyrmling").
- 'role': A brief combat role (e.g., "Leader," "Ranged Support," "Brute," "Solo Threat," "Minions").
- 'count': How many of this monster type.
- 'crEstimate': A rough CR estimate suitable for this monster in the context of the overall encounter difficulty and party level.
- 'reasoning': Briefly explain why this monster fits the environment, theme, or difficulty.

Also, provide 'overallEncounterNotes' with general advice on running this composition, potential tactics, or alternative ideas if the suggested monsters aren't quite right.

Aim for a challenging but fair encounter appropriate for the party level and desired difficulty. Consider monster synergies.
Output *only* the JSON structure as defined by the output schema.
`,
});

const suggestEncounterMonstersFlow = ai.defineFlow(
  {
    name: 'suggestEncounterMonstersFlow',
    inputSchema: EncounterMonsterSuggestionInputSchema,
    outputSchema: EncounterMonsterSuggestionOutputSchema,
  },
  async (input: EncounterMonsterSuggestionInput): Promise<EncounterMonsterSuggestionOutput> => {
    const flowOptions: any = {};
    if (input.modelId) {
      flowOptions.model = input.modelId as any;
    }
    if (input.maxOutputTokens) {
      flowOptions.modelConfig = { ...flowOptions.modelConfig, maxOutputTokens: input.maxOutputTokens };
    }
    
    const { output } = await prompt(
        {
            encounterDifficulty: input.encounterDifficulty,
            encounterEnvironment: input.encounterEnvironment,
            encounterDescription: input.encounterDescription,
            questSummary: input.questSummary,
            existingProjectMonsterNames: input.existingProjectMonsterNames,
            averagePartyLevel: input.averagePartyLevel,
            partySize: input.partySize,
            targetMonsterCount: input.targetMonsterCount,
        },
        Object.keys(flowOptions).length > 0 ? flowOptions : undefined
    );
    if (!output) {
      throw new Error('No output from suggestEncounterMonstersPrompt');
    }
    return output;
  }
);
