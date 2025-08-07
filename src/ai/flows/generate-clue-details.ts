
'use server';
/**
 * @fileOverview AI flow to generate detailed suggestions for a TTRPG clue.
 *
 * - generateClueDetails - Generates description, conclusion, and potential links for a clue.
 * - GenerateClueDetailsInput - Input schema.
 * - GenerateClueDetailsOutput - Output schema.
 */

import {ai} from '@/ai/genkit';
import {
    GenerateClueDetailsInputSchema,
    type GenerateClueDetailsInput,
    GenerateClueDetailsOutputSchema,
    type GenerateClueDetailsOutput
} from '@/ai/schemas/clue-generator-types';

export async function generateClueDetails(input: GenerateClueDetailsInput): Promise<GenerateClueDetailsOutput> {
  return generateClueDetailsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateClueDetailsPrompt',
  input: {schema: GenerateClueDetailsInputSchema.omit({modelId: true, maxOutputTokens: true})},
  output: {schema: GenerateClueDetailsOutputSchema},
  prompt: `You are an expert TTRPG mystery writer, skilled at crafting compelling clues.
A Dungeon Master needs help fleshing out a clue based on a starter idea.

Clue Starter Idea: "{{clueStarterText}}"
{{#if clueCategory}}Clue Category: {{clueCategory}}{{/if}}

{{#if questContext}}
Consider the following context from the DM's current quest design:
{{#if questContext.genre}}Genre: {{questContext.genre}}{{/if}}
{{#if questContext.settingStyle}}Setting Style: {{questContext.settingStyle}}{{/if}}
{{#if questContext.summary}}Quest Summary: {{questContext.summary}}{{/if}}
The clue details should align with this context.
{{else}}
Generate general clue details if no specific quest context is provided.
{{/if}}

Your tasks:
1.  Refine or expand "{{clueStarterText}}" into a more evocative "generatedTitle" for the clue.
2.  Write a "generatedDescription" (2-4 sentences) detailing what the clue is, where it might be found, or its appearance. Make it intriguing.
3.  Suggest a "suggestedConclusion" (1-2 sentences) this clue might point towards or what characters might infer from it. This can be a location, a person, a motive, etc.
4.  {{#if existingClues}}
    Review the following existing clues in the investigation:
    {{#each existingClues}}
    - ID: {{this.id}}, Title: "{{this.title}}"
    {{/each}}
    Based on your generated description and conclusion, identify up to 2 existing clues from the list above that this new clue could logically connect to. Provide their IDs in the "suggestedLinkedClueIDs" array. Only suggest links if they are strong and make sense. If no strong links, return an empty array.
    {{else}}
    No existing clues provided for linking. Set "suggestedLinkedClueIDs" to an empty array.
    {{/if}}

Ensure the generated title, description, and conclusion are creative and useful for a TTRPG.
`,
});

const generateClueDetailsFlow = ai.defineFlow(
  {
    name: 'generateClueDetailsFlow',
    inputSchema: GenerateClueDetailsInputSchema,
    outputSchema: GenerateClueDetailsOutputSchema,
  },
  async (input: GenerateClueDetailsInput) => {
    const flowOptions: any = {};
    if (input.modelId) {
      flowOptions.model = input.modelId as any;
    }
    if (input.maxOutputTokens) {
      flowOptions.modelConfig = { ...flowOptions.modelConfig, maxOutputTokens: input.maxOutputTokens };
    }

    const {output} = await prompt(
        {
            clueStarterText: input.clueStarterText,
            clueCategory: input.clueCategory,
            questContext: input.questContext,
            existingClues: input.existingClues,
        },
        Object.keys(flowOptions).length > 0 ? flowOptions : undefined
    );
    if (!output) {
      throw new Error('No output from generateClueDetailsPrompt');
    }
    return output;
  }
);
