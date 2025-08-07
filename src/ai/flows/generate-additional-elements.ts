
'use server';
/**
 * @fileOverview Generates additional key elements for a S.I.R.R. template.
 *
 * - generateAdditionalElements - Generates new elements.
 * - GenerateAdditionalElementsInput - Input schema.
 * - GenerateAdditionalElementsOutput - Output schema.
 */

import {ai} from '@/ai/genkit';
import {
    GenerateAdditionalElementsInputSchema,
    type GenerateAdditionalElementsInput,
    GenerateAdditionalElementsOutputSchema,
    type GenerateAdditionalElementsOutput
} from '@/ai/schemas/encounter-generator-types';

export async function generateAdditionalElements(input: GenerateAdditionalElementsInput): Promise<GenerateAdditionalElementsOutput> {
  return generateAdditionalElementsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateAdditionalElementsPrompt',
  input: {schema: GenerateAdditionalElementsInputSchema.omit({modelId: true, maxOutputTokens: true})},
  output: {schema: GenerateAdditionalElementsOutputSchema},
  prompt: `You are a creative assistant for a Dungeon Master designing TTRPG encounters using the S.I.R.R. framework.
The DM needs new, distinct "key element" ideas for a specific S.I.R.R. template.

S.I.R.R. Template Type: {{sirrType}}
Template Title: "{{templateTitle}}"
Template Description: "{{templateDescription}}"

Existing Key Elements (do not repeat these or very similar ideas):
{{#each existingElements}}
- {{{this}}}
{{/each}}

{{#if questContext}}
Consider the following context from the DM's current quest design to inspire the new elements:
{{#if questContext.genre}}Genre: {{questContext.genre}}{{/if}}
{{#if questContext.settingStyle}}Setting Style: {{questContext.settingStyle}}{{/if}}
{{#if questContext.summary}}Quest Summary: {{questContext.summary}}{{/if}}
The new elements should align with this context if possible.
{{else}}
Generate general elements if no specific quest context is provided.
{{/if}}

Generate {{count}} new, distinct key element ideas for this template. Each element should be a short phrase (3-7 words).
Focus on concrete, actionable things that can happen in an encounter.
Return *only* the new elements in the 'newElements' array.
`,
});

const generateAdditionalElementsFlow = ai.defineFlow(
  {
    name: 'generateAdditionalElementsFlow',
    inputSchema: GenerateAdditionalElementsInputSchema,
    outputSchema: GenerateAdditionalElementsOutputSchema,
  },
  async (input: GenerateAdditionalElementsInput) => {
    const flowOptions: any = {};
    if (input.modelId) {
      flowOptions.model = input.modelId as any;
    }
    if (input.maxOutputTokens) {
      flowOptions.modelConfig = { ...flowOptions.modelConfig, maxOutputTokens: input.maxOutputTokens };
    }

    const {output} = await prompt(
        {
            sirrType: input.sirrType,
            templateTitle: input.templateTitle,
            templateDescription: input.templateDescription,
            existingElements: input.existingElements,
            questContext: input.questContext,
            count: input.count,
        },
        Object.keys(flowOptions).length > 0 ? flowOptions : undefined
    );
    if (!output) {
      throw new Error('No output from generateAdditionalElementsPrompt');
    }
    return output;
  }
);
