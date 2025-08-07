
/**
 * @fileOverview Zod schemas and TypeScript types for the S.I.R.R. Encounter Generator flows.
 *
 * - GenerateDynamicScenarioInputSchema, GenerateDynamicScenarioInput
 * - GenerateDynamicScenarioOutputSchema, GenerateDynamicScenarioOutput
 * - GenerateAdditionalElementsInputSchema, GenerateAdditionalElementsInput
 * - GenerateAdditionalElementsOutputSchema, GenerateAdditionalElementsOutput
 */
import {z} from 'zod';

export const GenerateDynamicScenarioInputSchema = z.object({
  sirrType: z.enum(['Shift', 'Impose', 'Raise', 'Resolve']).describe('The S.I.R.R. type of the template.'),
  templateTitle: z.string().describe('The title of the S.I.R.R. template.'),
  templateDescription: z.string().describe('The description of the S.I.R.R. template.'),
  selectedElementText: z.string().describe('The specific key element selected by the user.'),
  questContext: z.object({
    genre: z.string().optional(),
    settingStyle: z.string().optional(),
    summary: z.string().optional().describe('A brief summary of the main quest storyline.')
  }).optional().describe('Optional context from the current quest being designed.'),
  modelId: z.string().optional().describe('Optional: The specific Genkit model ID to use for text generation.'),
  maxOutputTokens: z.number().int().positive().optional().describe('Optional: The maximum number of tokens for the AI response.'),
});
export type GenerateDynamicScenarioInput = z.infer<typeof GenerateDynamicScenarioInputSchema>;

export const GenerateDynamicScenarioOutputSchema = z.object({
  generatedScenarioText: z.string().describe('The AI-generated scenario based on the selected element and context.'),
});
export type GenerateDynamicScenarioOutput = z.infer<typeof GenerateDynamicScenarioOutputSchema>;


export const GenerateAdditionalElementsInputSchema = z.object({
  sirrType: z.enum(['Shift', 'Impose', 'Raise', 'Resolve']).describe('The S.I.R.R. type of the template.'),
  templateTitle: z.string().describe('The title of the S.I.R.R. template.'),
  templateDescription: z.string().describe('The description of the S.I.R.R. template.'),
  existingElements: z.array(z.string()).describe('A list of already existing key elements for this template.'),
  questContext: z.object({
    genre: z.string().optional(),
    settingStyle: z.string().optional(),
    summary: z.string().optional().describe('A brief summary of the main quest storyline.')
  }).optional().describe('Optional context from the current quest being designed.'),
  count: z.number().min(1).max(5).default(3).describe('Number of new elements to generate.'),
  modelId: z.string().optional().describe('Optional: The specific Genkit model ID to use for text generation.'),
  maxOutputTokens: z.number().int().positive().optional().describe('Optional: The maximum number of tokens for the AI response.'),
});
export type GenerateAdditionalElementsInput = z.infer<typeof GenerateAdditionalElementsInputSchema>;

export const GenerateAdditionalElementsOutputSchema = z.object({
  newElements: z.array(z.string()).describe('A list of newly generated, distinct key elements.'),
});
export type GenerateAdditionalElementsOutput = z.infer<typeof GenerateAdditionalElementsOutputSchema>;
