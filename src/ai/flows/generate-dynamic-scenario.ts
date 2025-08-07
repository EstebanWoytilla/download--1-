
'use server';
/**
 * @fileOverview Generates a dynamic scenario for a specific S.I.R.R. element.
 *
 * - generateDynamicScenario - Generates a scenario.
 * - GenerateDynamicScenarioInput - Input schema.
 * - GenerateDynamicScenarioOutput - Output schema.
 */

import {ai} from '@/ai/genkit';
import {
    GenerateDynamicScenarioInputSchema, 
    type GenerateDynamicScenarioInput,
    GenerateDynamicScenarioOutputSchema,
    type GenerateDynamicScenarioOutput
} from '@/ai/schemas/encounter-generator-types';


export async function generateDynamicScenario(input: GenerateDynamicScenarioInput): Promise<GenerateDynamicScenarioOutput> {
  return generateDynamicScenarioFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateDynamicScenarioPrompt',
  input: {schema: GenerateDynamicScenarioInputSchema.omit({modelId: true, maxOutputTokens: true})},
  output: {schema: GenerateDynamicScenarioOutputSchema},
  prompt: `You are a creative assistant for a Dungeon Master designing a TTRPG encounter.
The DM is using the S.I.R.R. framework (Shift, Impose, Raise, Resolve) to make encounters dynamic.
They have selected a specific "key element" from a template and need a compelling, concise example scenario (1-3 sentences) that illustrates this element in action.

S.I.R.R. Template Type: {{sirrType}}
Template Title: "{{templateTitle}}"
Template Description: "{{templateDescription}}"
Selected Key Element: "{{selectedElementText}}"

{{#if questContext}}
Consider the following context from the DM's current quest design:
{{#if questContext.genre}}Genre: {{questContext.genre}}{{/if}}
{{#if questContext.settingStyle}}Setting Style: {{questContext.settingStyle}}{{/if}}
{{#if questContext.summary}}Quest Summary: {{questContext.summary}}{{/if}}
Use this quest context to make your scenario more fitting, if possible.
{{else}}
Generate a general scenario if no specific quest context is provided.
{{/if}}

Generate a short, evocative scenario example for the selected key element. Focus on what happens and its immediate impact.
For example, if the element is "Sudden blizzard" and the template is "Sudden Weather Shift", a scenario might be: "As combat rages in the mountain pass, a blinding blizzard suddenly descends, dropping visibility to near zero and making ranged attacks nearly impossible."
The scenario should be distinct and directly usable as boxed text or an event description for the DM.
`,
});

const generateDynamicScenarioFlow = ai.defineFlow(
  {
    name: 'generateDynamicScenarioFlow',
    inputSchema: GenerateDynamicScenarioInputSchema,
    outputSchema: GenerateDynamicScenarioOutputSchema,
  },
  async (input: GenerateDynamicScenarioInput) => {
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
            selectedElementText: input.selectedElementText,
            questContext: input.questContext,
        },
        Object.keys(flowOptions).length > 0 ? flowOptions : undefined
    );
    if (!output) {
      throw new Error('No output from generateDynamicScenarioPrompt');
    }
    return output;
  }
);
