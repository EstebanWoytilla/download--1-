
'use server';
/**
 * @fileOverview An AI agent for generating suggestions for specific monster creation fields.
 *
 * - generateMonsterFieldSuggestion - Generates a suggestion for a monster field.
 */

import { ai } from '@/ai/genkit';
import {
  GenerateMonsterFieldSuggestionInputSchema,
  type GenerateMonsterFieldSuggestionInput,
  GenerateMonsterFieldSuggestionOutputSchema,
  type GenerateMonsterFieldSuggestionOutput,
} from '@/ai/schemas/monster-field-suggestion-types';

export async function generateMonsterFieldSuggestion(input: GenerateMonsterFieldSuggestionInput): Promise<GenerateMonsterFieldSuggestionOutput> {
  return generateMonsterFieldSuggestionFlow(input);
}

const promptTemplate = `
You are an expert TTRPG monster designer assistant.
The user is creating a monster and needs a suggestion for the "{{fieldType}}" field.

{{#if questSummary}}
The monster is being designed for a quest with the following summary:
"{{questSummary}}"
{{else}}
No specific quest context is provided. Generate a general suggestion.
{{/if}}

{{#if existingMonsterDetails}}
Current details for the monster concept:
{{#if existingMonsterDetails.monsterConcept}} - Concept: "{{existingMonsterDetails.monsterConcept}}"{{/if}}
{{#if existingMonsterDetails.monsterRole}} - Role: "{{existingMonsterDetails.monsterRole}}"{{/if}}
{{#if existingMonsterDetails.primaryEnvironment}} - Environment: "{{existingMonsterDetails.primaryEnvironment}}"{{/if}}
{{#if existingMonsterDetails.visualStyle}} - Visual Style: "{{existingMonsterDetails.visualStyle}}"{{/if}}
{{#if existingMonsterDetails.description}} - Description: "{{existingMonsterDetails.description}}"{{/if}}
{{#if existingMonsterDetails.size}} - Size: {{existingMonsterDetails.size}}{{/if}}
{{#if existingMonsterDetails.creatureType}} - Type: {{existingMonsterDetails.creatureType}}{{/if}}
{{#if existingMonsterDetails.alignment}} - Alignment: {{existingMonsterDetails.alignment}}{{/if}}
{{#if existingMonsterDetails.challengeRating}} - CR: {{existingMonsterDetails.challengeRating}}{{/if}}
{{#if existingMonsterDetails.keyTraits}} - Key Traits: {{#each existingMonsterDetails.keyTraits}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}{{/if}}
{{/if}}

Based on this information, provide a creative and fitting suggestion for the "{{fieldType}}".
The suggestion should be a concise phrase or short description suitable for direct use in that field.
For example:
- If fieldType is "concept", a suggestion might be "A swarm of sentient, electrically charged insects".
- If fieldType is "role", a suggestion might be "Area denial / Swarm harasser".
- If fieldType is "environment", a suggestion might be "Polluted industrial wasteland".
- If fieldType is "visualStyle", a suggestion might be "Bio-luminescent with geometric patterns".
- If fieldType is "name", a suggestion might be "The Chronoskimmer" or "Gloomfang".

Return *only* the suggestion text in the 'suggestion' field.
`;

const generateMonsterFieldSuggestionFlow = ai.defineFlow(
  {
    name: 'generateMonsterFieldSuggestionFlow',
    inputSchema: GenerateMonsterFieldSuggestionInputSchema,
    outputSchema: GenerateMonsterFieldSuggestionOutputSchema,
  },
  async (input: GenerateMonsterFieldSuggestionInput) => {
    const prompt = ai.definePrompt({
        name: `monsterFieldSuggestionPrompt_${input.fieldType}`, // Dynamic prompt name
        input: { schema: GenerateMonsterFieldSuggestionInputSchema.omit({ maxOutputTokens: true }) }, // modelId not in schema
        output: { schema: GenerateMonsterFieldSuggestionOutputSchema },
        prompt: promptTemplate,
    });
    
    const flowOptions: any = {};
    if (input.maxOutputTokens) {
      flowOptions.modelConfig = { maxOutputTokens: input.maxOutputTokens };
    }
    // modelId is not expected in the input schema for this specific flow,
    // it will rely on the default from Monster Generator or AI Settings.

    const { output } = await prompt(
      { // Pass only relevant fields to the prompt text generation part
        fieldType: input.fieldType,
        questSummary: input.questSummary,
        existingMonsterDetails: input.existingMonsterDetails,
      },
      Object.keys(flowOptions).length > 0 ? flowOptions : undefined
    );

    if (!output?.suggestion) {
      throw new Error('Failed to generate suggestion from LLM.');
    }
    return output;
  }
);
