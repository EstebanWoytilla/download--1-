
'use server';
/**
 * @fileOverview An AI agent for generating Non-Player Characters (NPCs) with traits, motivations, and backstories, including a portrait.
 *
 * - generateNpc - A function that handles the NPC generation process.
 * - GenerateNpcInput - The input type for the generateNpc function.
 * - GenerateNpcOutput - The return type for the generateNpc function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';

const GenerateNpcInputSchema = z.object({
  role: z
    .string()
    .describe('The role of the NPC (e.g., Ally, Villain, Guide, Trickster, Neutral).'),
  traits: z.string().describe('The traits of the NPC (e.g., Curious, Vengeful, Kind, Deceitful).'),
  motivation: z.string().describe('The motivation of the NPC (e.g., Revenge, Redemption, Profit, Knowledge).'),
  backstoryDetails: z
    .string()
    .describe('Specific details or history the NPC has with a character or group.'),
  portraitStyle: z
    .string()
    .describe('The style of the portrait to generate (e.g., stylized, realistic, sketch).'),
  modelId: z.string().optional().describe('Optional: The specific Genkit model ID to use for text generation (e.g., googleai/gemini-1.5-pro-latest).'),
});
export type GenerateNpcInput = z.infer<typeof GenerateNpcInputSchema>;

const GenerateNpcOutputSchema = z.object({
  npcDetails: z.string().describe('A detailed description of the NPC, including traits, motivations, and backstory.'),
  portraitDataUri: z
    .string()
    .describe(
      `A data URI of the generated NPC portrait, including MIME type and Base64 encoding (data:<mimetype>;base64,<encoded_data>).
       This is an image file such as PNG or JPG.`
    ),
});
export type GenerateNpcOutput = z.infer<typeof GenerateNpcOutputSchema>;

export async function generateNpc(input: GenerateNpcInput): Promise<GenerateNpcOutput> {
  return generateNpcFlow(input);
}

const npcPrompt = ai.definePrompt({
  name: 'npcPrompt',
  input: {schema: GenerateNpcInputSchema.omit({ modelId: true })}, // modelId is not part of the prompt content itself
  output: {schema: GenerateNpcOutputSchema.omit({ portraitDataUri: true })}, // LLM only generates details
  prompt: `You are a fantasy RPG Non-Player Character (NPC) generator. Based on the input, create a detailed description of the NPC, including their traits, motivations, and backstory.

Role: {{{role}}}
Traits: {{{traits}}}
Motivation: {{{motivation}}}
Backstory Details: {{{backstoryDetails}}}

Portrait Style (for image reference): {{{portraitStyle}}}

Generate the NPC details. The image will be generated separately.
`,
});

const generateNpcFlow = ai.defineFlow(
  {
    name: 'generateNpcFlow',
    inputSchema: GenerateNpcInputSchema,
    outputSchema: GenerateNpcOutputSchema,
  },
  async input => {
    const promptOptions = input.modelId ? { model: input.modelId as any } : {};
    const {output: detailsOutput} = await npcPrompt(
      { // Pass only relevant fields to the prompt
        role: input.role,
        traits: input.traits,
        motivation: input.motivation,
        backstoryDetails: input.backstoryDetails,
        portraitStyle: input.portraitStyle,
      },
      promptOptions
    );

    if (!detailsOutput?.npcDetails) {
      throw new Error('No npcDetails output from npcPrompt');
    }

    // Generate the image using Gemini 2.0 Flash, regardless of the text model selected
    const {media} = await ai.generate({
      model: 'googleai/gemini-2.0-flash-exp', 
      prompt: [
        {
          text: `Generate an image of an NPC with the following description: ${detailsOutput.npcDetails}. The image should be in the style of ${input.portraitStyle}.`,
        },
      ],
      config: {
        responseModalities: ['TEXT', 'IMAGE'],
      },
    });

    if (!media?.url) {
        throw new Error('Failed to generate NPC portrait image.');
    }

    return {
      npcDetails: detailsOutput.npcDetails,
      portraitDataUri: media.url,
    };
  }
);

