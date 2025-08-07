
/**
 * @fileOverview Zod schemas and TypeScript types for the AI Treasure Generator flow.
 */
import { z } from 'zod';

export const GenerateTreasureInputSchema = z.object({
  treasureContext: z
    .string()
    .min(1, 'Treasure context is required.')
    .describe(
      "Describe the situation or location where the treasure is found or awarded (e.g., 'In a bandit captain's locked chest,' 'Reward for slaying the dragon,' 'Hidden in an ancient elven ruin')."
    ),
  treasureType: z
    .enum([
      'Currency',
      'Magic Weapon',
      'Magic Armor',
      'Magic Wondrous Item',
      'Potion',
      'Scroll',
      'Gemstones',
      'Art Object',
      'Mundane Gear',
      'Any Non-Magical',
      'Any Magical',
    ])
    .describe('The general category of treasure to generate.'),
  rarityHint: z
    .enum(['Common', 'Uncommon', 'Rare', 'Very Rare', 'Legendary', 'Artifact', 'Varies', 'Not Applicable'])
    .optional()
    .describe('Desired rarity for magical items. Select "Not Applicable" for non-magical types like Currency or Mundane Gear.'),
  valueExpectation: z
    .enum(['Small token', 'Minor find', 'Decent reward', 'Significant treasure', 'Major hoard'])
    .describe('The general expected value or significance of the treasure.'),
  visualStyle: z
    .string()
    .min(1, 'Visual style is required.')
    .describe(
      "Describe the desired look and feel of the treasure (e.g., 'Ornate and elven-crafted,' 'Crude orcish make,' 'Glowing with divine energy,' 'Ancient and covered in runes,' 'Simple but well-made')."
    ),
  adventureTheme: z
    .string()
    .optional()
    .describe(
      'Optional: Briefly describe the overall theme or key elements of your adventure or quest (e.g., "Classic fantasy dragon hunt," "Grim horror investigation," "High-tech cyberpunk heist") to help the AI make the treasure more thematically appropriate.'
    ),
  modelId: z.string().optional().describe('Optional: The specific Genkit model ID to use for text generation.'),
});
export type GenerateTreasureInput = z.infer<typeof GenerateTreasureInputSchema>;

export const GenerateTreasureOutputSchema = z.object({
  name: z.string().describe('The name of the generated treasure item (e.g., "Coins of the Lost Kingdom," "Amulet of Minor Warding").'),
  description: z
    .string()
    .describe(
      'A detailed description of the treasure, including its appearance, any relevant lore or history, and for magic items, their properties and mechanics in a D&D 5e style.'
    ),
  imageDataUri: z
    .string()
    .describe(
      "A data URI of the generated treasure image, including MIME type and Base64 encoding (data:<mimetype>;base64,<encoded_data>). This is an image file such as PNG or JPG."
    ),
});
export type GenerateTreasureOutput = z.infer<typeof GenerateTreasureOutputSchema>;

