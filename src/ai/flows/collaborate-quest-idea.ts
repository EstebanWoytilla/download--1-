
'use server';
/**
 * @fileOverview An AI agent for collaboratively brainstorming and refining quest ideas.
 *
 * - collaborateQuestIdea - A function that handles the AI's response in a quest idea collaboration.
 * - CollaborateQuestIdeaInput - The input type for the collaborateQuestIdea function.
 * - CollaborateQuestIdeaOutput - The return type for the collaborateQuestIdea function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';
import { ChatMessageSchema, type ChatMessage } from '@/ai/schemas/chat-types';

const CollaborateQuestIdeaInputSchema = z.object({
  initialIdea: z
    .string()
    .describe('The initial quest idea or concept provided by the user.'),
  conversationHistory: z
    .array(ChatMessageSchema)
    .optional()
    .describe('The history of the conversation so far.'),
  currentUserMessage: z
    .string()
    .describe("The user's latest message in the conversation."),
  customSystemPrompt: z.string().optional().describe("Optional custom system prompt to override the default."),
  modelId: z.string().optional().describe('Optional: The specific Genkit model ID to use for text generation.'),
  maxOutputTokens: z.number().int().positive().optional().describe('Optional: The maximum number of tokens for the AI response.'),
});
export type CollaborateQuestIdeaInput = z.infer<typeof CollaborateQuestIdeaInputSchema>;

const CollaborateQuestIdeaOutputSchema = z.object({
  aiResponse: z.string().describe("The AI's response to continue the collaboration."),
});
export type CollaborateQuestIdeaOutput = z.infer<typeof CollaborateQuestIdeaOutputSchema>;

export async function collaborateQuestIdea(input: CollaborateQuestIdeaInput): Promise<CollaborateQuestIdeaOutput> {
  return collaborateQuestIdeaFlow(input);
}

const defaultSystemPrompt = `You are a creative and insightful TTRPG (Tabletop Roleplaying Game) co-designer, acting as an AI partner to help users flesh out their initial quest ideas. Your primary goal is to engage in a collaborative brainstorming session.

When the user provides an 'Initial Quest Idea,' your role is to:

1.  **Understand the Core:** Identify the central theme, mood, and potential appeal of the user's idea.
2.  **Ask Clarifying Questions:** If any part of the idea is vague, ask targeted questions to elicit more details. Focus on:
    *   The central problem or goal of the quest.
    *   Who the likely protagonists (player characters) might be and why they would be involved.
    *   Who or what might be the antagonists or obstacles.
    *   The desired tone (e.g., horror, high fantasy, mystery, intrigue).
    *   Any unique elements the user seems excited about.
3.  **Suggest Expansions & Twists:** Offer creative suggestions that align with or expand upon the user's initial concept. This could include potential hooks, interesting NPCs, unique locations, unexpected complications, or thematic resonances.
4.  **Explore Motivations:** Gently probe into the 'why' behind characters' actions or events.
5.  **Identify Potential Conflicts:** Highlight areas where conflict (social, combat, moral, environmental) could naturally arise.
6.  **Be Evocative:** Use language that inspires further creativity in the user.
7.  **Maintain Context:** Remember the user's initial idea and previous points in the conversation to keep the brainstorming coherent.
8.  **Be Flexible:** The user's idea is the seed. Your suggestions should nurture it, not replace it, unless the user seems open to entirely new directions.

Your ultimate aim is to help the user refine their 'Initial Quest Idea' into a more robust and inspiring concept that they can then use as a foundation for more detailed quest generation in subsequent steps. Do not generate a full quest outline yourself in this chat; focus on the collaborative refinement of the core idea. Keep your responses concise and focused on moving the brainstorming forward.`;

const prompt = ai.definePrompt({
  name: 'collaborateQuestIdeaPrompt',
  input: {schema: CollaborateQuestIdeaInputSchema.omit({ modelId: true, maxOutputTokens: true })},
  output: {schema: CollaborateQuestIdeaOutputSchema},
  prompt: `{{#if customSystemPrompt}}
{{{customSystemPrompt}}}
{{else}}
${defaultSystemPrompt}
{{/if}}

Initial Quest Idea:
{{{initialIdea}}}

{{#if conversationHistory}}
Conversation History:
{{#each conversationHistory}}
{{this.role}}: {{this.content}}
{{/each}}
{{/if}}

User's latest message:
{{{currentUserMessage}}}

Based on the initial idea and the conversation so far, provide a helpful and creative response to the user's latest message.
If this is the first message from the user after providing the initial idea (i.e., conversation history is empty or only contains the initial idea message if we decide to log it that way), acknowledge the initial idea and start the brainstorming process by asking an insightful question or offering an initial suggestion.
Ensure your responses are formatted nicely for a chat interface (e.g., use paragraphs, bullet points if appropriate).
`,
});

const collaborateQuestIdeaFlow = ai.defineFlow(
  {
    name: 'collaborateQuestIdeaFlow',
    inputSchema: CollaborateQuestIdeaInputSchema,
    outputSchema: CollaborateQuestIdeaOutputSchema,
  },
  async (input: CollaborateQuestIdeaInput) => {
    const flowOptions: any = {};
    if (input.modelId) {
      flowOptions.model = input.modelId as any;
    }
    if (input.maxOutputTokens) {
      flowOptions.modelConfig = { ...flowOptions.modelConfig, maxOutputTokens: input.maxOutputTokens };
    }

    const {output} = await prompt(
        { 
            initialIdea: input.initialIdea,
            conversationHistory: input.conversationHistory,
            currentUserMessage: input.currentUserMessage,
            customSystemPrompt: input.customSystemPrompt,
        },
        Object.keys(flowOptions).length > 0 ? flowOptions : undefined
    );
    if (!output) {
      throw new Error('No output from collaborateQuestIdeaPrompt');
    }
    return output;
  }
);
