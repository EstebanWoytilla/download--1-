
'use server';
/**
 * @fileOverview An AI agent for generating treasure items with descriptions and images.
 *
 * - generateTreasure - A function that handles the treasure generation process.
 * - GenerateTreasureInput - The input type for the generateTreasure function.
 * - GenerateTreasureOutput - The return type for the generateTreasure function.
 */

import { ai } from '@/ai/genkit';
import {
  GenerateTreasureInputSchema,
  type GenerateTreasureInput,
  GenerateTreasureOutputSchema,
  type GenerateTreasureOutput,
} from '@/ai/schemas/treasure-generator-types';

export async function generateTreasure(input: GenerateTreasureInput): Promise<GenerateTreasureOutput> {
  return generateTreasureFlow(input);
}

const treasureDetailsPrompt = ai.definePrompt({
  name: 'treasureDetailsPrompt',
  input: { schema: GenerateTreasureInputSchema.omit({modelId: true}) },
  // We only want the name and description from this first prompt.
  output: { schema: GenerateTreasureOutputSchema.pick({ name: true, description: true }) },
  prompt: `You are an expert D&D 5th Edition Dungeon Master specializing in creating evocative and balanced treasure items.
Your knowledge base includes the 5e SRD and common 5etools content.
Based on the user's request, generate a compelling treasure item with a name and a detailed description.

Treasure Context: {{{treasureContext}}}
Treasure Type: {{{treasureType}}}
{{#if rarityHint}}Rarity Hint: {{rarityHint}}{{/if}}
Value Expectation: {{{valueExpectation}}}
Visual Style for Image: {{{visualStyle}}}
{{#if adventureTheme}}Adventure Theme: {{{adventureTheme}}}{{/if}}

Your tasks:
1.  Generate a creative and fitting "name" for the treasure.
2.  Write a "description" for the treasure.
    -   For tangible items (weapons, armor, wondrous items, etc.), describe its appearance based on the visual style, any interesting lore or history, and its function.
    -   For Currency, describe the coins (material, markings, origin) and approximate quantity/value based on the value expectation.
    -   For Gemstones or Art Objects, describe their appearance, quality, and estimated value.
    -   For Potions or Scrolls, describe their appearance and the magical effect they contain.
    -   If it's a magic item, ensure its properties are balanced for the suggested rarity (if provided) and clearly explained in D&D 5e mechanical terms. If rarity is 'Varies', you can invent something suitable. If 'Not Applicable', do not make it magical unless the type implies it (e.g. Potion).

Adhere to the D&D 5e style and tone.
The "imageDataUri" will be generated separately. Focus on crafting an excellent name and description here.
`,
});

const generateTreasureFlow = ai.defineFlow(
  {
    name: 'generateTreasureFlow',
    inputSchema: GenerateTreasureInputSchema,
    outputSchema: GenerateTreasureOutputSchema,
  },
  async (input: GenerateTreasureInput) => {
    const promptOptions = input.modelId ? { model: input.modelId as any } : {};
    const detailsResponse = await treasureDetailsPrompt(
        {
            treasureContext: input.treasureContext,
            treasureType: input.treasureType,
            rarityHint: input.rarityHint,
            valueExpectation: input.valueExpectation,
            visualStyle: input.visualStyle,
            adventureTheme: input.adventureTheme,
        },
        promptOptions
    );
    if (!detailsResponse?.output?.name || !detailsResponse?.output?.description) {
      throw new Error('Failed to generate treasure details from LLM.');
    }
    const { name, description } = detailsResponse.output;

    const imagePromptText = `Generate an image of a treasure item.
Name: ${name}
Description: ${description}
Visual Style: ${input.visualStyle}
The item should be the clear focus of the image, suitable for an inventory icon or illustration.`;

    const { media } = await ai.generate({
      model: 'googleai/gemini-2.0-flash-exp',
      prompt: [{ text: imagePromptText }],
      config: {
        responseModalities: ['TEXT', 'IMAGE'],
      },
    });

    if (!media?.url) {
      throw new Error('Failed to generate treasure image.');
    }

    return {
      name,
      description,
      imageDataUri: media.url,
    };
  }
);

