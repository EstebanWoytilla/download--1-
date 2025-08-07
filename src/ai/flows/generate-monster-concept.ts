
'use server';
/**
 * @fileOverview An AI agent for generating monster concepts with descriptions, key traits, images, and suggested stats.
 *
 * - generateMonsterConcept - A function that handles the monster concept generation process.
 */

import { ai } from '@/ai/genkit';
import {
  GenerateMonsterConceptInputSchema,
  type GenerateMonsterConceptInput,
  GenerateMonsterConceptOutputSchema,
  type GenerateMonsterConceptOutput,
} from '@/ai/schemas/monster-generator-types';
import { z } from 'zod';

export async function generateMonsterConcept(input: GenerateMonsterConceptInput): Promise<GenerateMonsterConceptOutput> {
  return generateMonsterConceptFlow(input);
}

// Prompt for generating name, description, key traits, and suggested stats
const monsterDetailsPrompt = ai.definePrompt({
  name: 'monsterDetailsPrompt',
  input: { schema: GenerateMonsterConceptInputSchema.omit({ modelId: true }) }, // modelId is not for prompt templating
  output: { 
    schema: z.object({
        name: GenerateMonsterConceptOutputSchema.shape.name,
        description: GenerateMonsterConceptOutputSchema.shape.description,
        keyTraits: GenerateMonsterConceptOutputSchema.shape.keyTraits,
        suggestedAC: GenerateMonsterConceptOutputSchema.shape.suggestedAC,
        suggestedHP: GenerateMonsterConceptOutputSchema.shape.suggestedHP,
        suggestedAttackBonus: GenerateMonsterConceptOutputSchema.shape.suggestedAttackBonus,
        suggestedDamagePerRound: GenerateMonsterConceptOutputSchema.shape.suggestedDamagePerRound,
        suggestedSaveDC: GenerateMonsterConceptOutputSchema.shape.suggestedSaveDC,
    })
  },
  prompt: `You are an expert TTRPG monster designer, tasked with creating an initial concept for a new creature, including suggested baseline statistics based on D&D 5e principles.

User Input:
- Concept: {{{monsterConcept}}}
- Desired Role: {{{monsterRole}}}
- Primary Environment: {{{primaryEnvironment}}}
- Visual Style (for image reference later): {{{visualStyle}}}
- Desired Challenge Rating (CR): {{{challengeRating}}}
- Size: {{{size}}}
- Creature Type: {{{creatureType}}}
- Alignment: {{{alignment}}}

{{#if inspirationSnippets.length}}
--- User-Provided Inspiration Snippets (Consider these guiding principles or examples carefully) ---
{{#each inspirationSnippets}}
Snippet:
{{{this}}}
---
{{/each}}
--- End of User-Provided Inspiration Snippets ---
{{/if}}

Your Task:
1.  Generate a creative and fitting "name" for the monster.
2.  Write a "description" (2-4 sentences) that captures its essence, appearance, and typical behavior or threat. This description should be inspired by the concept, role, environment, size, creatureType, and alignment.
3.  List 2 to 4 "keyTraits". These should be short, impactful phrases describing defining characteristics or simple abilities (e.g., "Ethereal Form," "Venomous Bite," "Ambushes from Shadows," "Regenerates in Darkness"). These traits should align with the monster's overall concept including its size, type, and alignment. Avoid complex mechanics; focus on evocative concepts.
4.  Based on the Desired Challenge Rating (CR {{{challengeRating}}}), suggest the following baseline D&D 5e statistics:
    -   "suggestedAC": A typical Armor Class.
    -   "suggestedHP": Typical Hit Points (provide an average and a simple dice expression like "75 (10d10 + 20)").
    -   "suggestedAttackBonus": A typical attack bonus.
    -   "suggestedDamagePerRound": Typical average damage per round (provide an average and a simple dice example like "27 (6d6 + 6)").
    -   "suggestedSaveDC": A typical Save DC for its abilities.

The visual style is for later image generation, but let it inform the description if appropriate.
Ensure your output adheres to the requested schema for name, description, traits, and suggested stats.
Do NOT output the size, creatureType, or alignment fields yourself; use them as context for your generation.
If inspiration snippets are provided, try to incorporate their themes, mechanics, or terminology if relevant to the monster concept.
`,
});

const generateMonsterConceptFlow = ai.defineFlow(
  {
    name: 'generateMonsterConceptFlow',
    inputSchema: GenerateMonsterConceptInputSchema,
    outputSchema: GenerateMonsterConceptOutputSchema, 
  },
  async (input: GenerateMonsterConceptInput): Promise<GenerateMonsterConceptOutput> => {
    // Step 1: Generate monster name, description, key traits, and suggested stats
    const promptOptions = input.modelId ? { model: input.modelId as any } : {};
    const { output: detailsOutput } = await monsterDetailsPrompt(
      { 
        monsterConcept: input.monsterConcept,
        monsterRole: input.monsterRole,
        primaryEnvironment: input.primaryEnvironment,
        visualStyle: input.visualStyle,
        challengeRating: input.challengeRating,
        size: input.size,
        creatureType: input.creatureType,
        alignment: input.alignment,
        inspirationSnippets: input.inspirationSnippets, // Pass snippets here
      },
      promptOptions
    );

    if (!detailsOutput?.name || 
        !detailsOutput?.description || 
        !detailsOutput.keyTraits ||
        detailsOutput.suggestedAC === undefined ||
        detailsOutput.suggestedHP === undefined ||
        detailsOutput.suggestedAttackBonus === undefined ||
        detailsOutput.suggestedDamagePerRound === undefined ||
        detailsOutput.suggestedSaveDC === undefined
    ) {
      console.error('LLM output for monster details was missing fields:', detailsOutput);
      throw new Error('Failed to generate complete monster details or stats from LLM.');
    }
    const { 
        name, 
        description, 
        keyTraits, 
        suggestedAC, 
        suggestedHP, 
        suggestedAttackBonus, 
        suggestedDamagePerRound, 
        suggestedSaveDC 
    } = detailsOutput;

    // Step 2: Generate image based on description and visual style
    const imagePromptText = `Generate an image of a fantasy monster.
Name: ${name}
Description: ${description}
Key Traits: ${keyTraits.join(', ')}
Size: ${input.size}
Creature Type: ${input.creatureType}
Alignment: ${input.alignment}
Visual Style: ${input.visualStyle}
Challenge Rating Context: CR ${input.challengeRating}
The monster should be the clear focus of the image, suitable for a bestiary illustration. Ensure the style matches the 'Visual Style' provided.`;

    const { media } = await ai.generate({
      model: 'googleai/gemini-2.0-flash-exp', // Image generation remains on this model
      prompt: [{ text: imagePromptText }],
      config: {
        responseModalities: ['TEXT', 'IMAGE'],
      },
    });

    if (!media?.url) {
      throw new Error('Failed to generate monster image.');
    }

    // Construct the full output, including pass-through fields from input
    return {
      name,
      description,
      keyTraits,
      imageDataUri: media.url,
      suggestedAC,
      suggestedHP,
      suggestedAttackBonus,
      suggestedDamagePerRound,
      suggestedSaveDC,
      size: input.size, 
      creatureType: input.creatureType, 
      alignment: input.alignment, 
    };
  }
);

