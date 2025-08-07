
'use server';
/**
 * @fileOverview An AI agent for generating compelling titles for TTRPG projects.
 *
 * - generateTitles - A function that generates title suggestions.
 * - GenerateTitleInput - The input type for the generateTitles function.
 * - GenerateTitleOutput - The return type for the generateTitles function.
 */

import { ai } from '@/ai/genkit';
import {
  GenerateTitleInputSchema,
  type GenerateTitleInput,
  GenerateTitleOutputSchema,
  type GenerateTitleOutput,
} from '@/ai/schemas/title-generator-types';

export async function generateTitles(input: GenerateTitleInput): Promise<GenerateTitleOutput> {
  return generateTitleFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateTitlePrompt',
  input: { schema: GenerateTitleInputSchema.omit({ maxOutputTokens: true }) }, // modelId not in schema
  output: { schema: GenerateTitleOutputSchema },
  prompt: `You are an expert TTRPG module writer, skilled at crafting evocative and fitting titles.
Generate {{count}} compelling title suggestions for a project based on the following details.
The titles should be distinct from the current title if provided.

Project Type: {{projectType}}
{{#if currentTitle}}Current Title: "{{currentTitle}}" (try to suggest different titles){{/if}}

Available Context:
{{#if currentSummary}}Summary: {{{currentSummary}}}{{/if}}
{{#if brainstormInitialIdea}}Brainstormed Idea: {{{brainstormInitialIdea}}}{{/if}}
{{#if parentCampaignSummary}}This is Act {{actOrder}} of a larger campaign. Parent Campaign Summary: {{{parentCampaignSummary}}}{{/if}}
{{#if hooks}}Adventure Hooks:
{{#each hooks}}- {{{this}}}{{/each}}{{/if}}
{{#if possibleComplications}}Complications:
{{#each possibleComplications}}- {{{this}}}{{/each}}{{/if}}
{{#if conclusion}}Conclusion: {{{conclusion}}}{{/if}}
{{#if clues}}Key Clues/Plot Points:
{{#each clues}}- {{{this}}}{{/each}}{{/if}}

Based on the type and available context, generate {{count}} varied and engaging title suggestions.
Return *only* the new titles in the 'suggestedTitles' array.
For an 'Act', the title should reflect its specific part of the story within the larger campaign.
For a 'Campaign Arc', the title should be grand and encompass the entire storyline.
For 'Side Quest' or 'Main Quest', the title should be appropriate for a standalone adventure or a major questline.
`,
});

const generateTitleFlow = ai.defineFlow(
  {
    name: 'generateTitleFlow',
    inputSchema: GenerateTitleInputSchema,
    outputSchema: GenerateTitleOutputSchema,
  },
  async (input: GenerateTitleInput) => {
    const flowOptions: any = {};
    if (input.maxOutputTokens) {
      flowOptions.modelConfig = { maxOutputTokens: input.maxOutputTokens };
    }
    // modelId is not part of input for this flow

    const promptInput = { ...input };
    delete (promptInput as any).maxOutputTokens;

    const { output } = await prompt(
        promptInput,
        Object.keys(flowOptions).length > 0 ? flowOptions : undefined
    );
    if (!output) {
      throw new Error('No output from generateTitlePrompt');
    }
    return output;
  }
);
