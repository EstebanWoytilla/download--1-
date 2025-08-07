
/**
 * @fileOverview Zod schemas and TypeScript types for the AI Monster Concept Generator flow.
 */
import { z } from 'zod';

export const GenerateMonsterConceptInputSchema = z.object({
  monsterConcept: z
    .string()
    .min(1, 'Monster concept is required.')
    .describe(
      "A brief idea or core concept for the monster (e.g., 'A skeletal warrior that reanimates when approached', 'A slime that mimics treasure chests')."
    ),
  monsterRole: z 
    .string()
    .min(1, 'Role is required.')
    .describe(
      "The suggested combat or narrative role for the monster (e.g., 'Area controller', 'Stealthy ambusher', 'Tanky defender', 'Swarm creature')."
    ),
  primaryEnvironment: z
    .string()
    .min(1, 'Primary environment is required.')
    .describe(
      "The primary environment or habitat where this monster is typically found (e.g., 'Ancient tomb', 'Cursed forest', 'Volcanic caves', 'Underwater reef')."
    ),
  visualStyle: z
    .string()
    .min(1, 'Visual style is required.')
    .describe(
      "Describe the desired look and feel for the monster's image (e.g., 'Dark fantasy sketch', 'Glowing magical aura', 'Cartoonish and quirky', 'Photorealistic and grotesque')."
    ),
  challengeRating: z
    .string()
    .min(1, 'Challenge Rating (CR) is required.')
    .describe("The desired Challenge Rating for the monster (e.g., '1/4', '5', '10')."),
  size: z
    .string()
    .min(1, 'Size is required.')
    .describe("The size of the monster (e.g., Tiny, Small, Medium, Large, Huge, Gargantuan)."),
  creatureType: z
    .string()
    .min(1, 'Creature type is required.')
    .describe("The creature type (e.g., Beast, Undead, Construct)."),
  alignment: z
    .string()
    .min(1, 'Alignment is required.')
    .describe("The monster's alignment (e.g., Lawful Evil, Chaotic Neutral, Unaligned)."),
  modelId: z.string().optional().describe('Optional: The specific Genkit model ID to use for text generation (e.g., googleai/gemini-1.5-pro-latest).'),
  inspirationSnippets: z.array(z.string()).optional().describe('Selected text snippets from the user\'s knowledge base to guide generation.'),
});
export type GenerateMonsterConceptInput = z.infer<typeof GenerateMonsterConceptInputSchema>;

export const GenerateMonsterConceptOutputSchema = z.object({
  name: z.string().describe('A creative and fitting name for the monster.'),
  description: z
    .string()
    .describe(
      'A short, evocative description of the monster (2-4 sentences), covering its appearance, notable features, and typical behavior.'
    ),
  keyTraits: z
    .array(z.string())
    .min(2)
    .max(4)
    .describe(
      'A list of 2-4 simple, evocative key traits or abilities that define the monster (e.g., "Regenerates in moonlight", "Immune to fire", "Can teleport short distances", "Splits into smaller versions when hit hard").'
    ),
  imageDataUri: z
    .string()
    .describe(
      "A data URI of the generated monster image, including MIME type and Base64 encoding (data:<mimetype>;base64,<encoded_data>). This is an image file such as PNG or JPG."
    ),
  suggestedAC: z.string().describe("Suggested Armor Class for the monster based on its CR."),
  suggestedHP: z.string().describe("Suggested Hit Points (average and dice example) for the monster based on its CR."),
  suggestedAttackBonus: z.string().describe("Suggested Attack Bonus for the monster based on its CR."),
  suggestedDamagePerRound: z.string().describe("Suggested average Damage Per Round for the monster based on its CR."),
  suggestedSaveDC: z.string().describe("Suggested Save DC for abilities the monster might have, based on its CR."),
  // These fields are passed through from input and are thus not optional.
  size: z.string().describe("The size of the monster."),
  creatureType: z.string().describe("The creature type of the monster."),
  alignment: z.string().describe("The alignment of the monster."),
});
export type GenerateMonsterConceptOutput = z.infer<typeof GenerateMonsterConceptOutputSchema>;

