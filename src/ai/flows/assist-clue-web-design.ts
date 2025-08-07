
'use server';
/**
 * @fileOverview An AI agent that assists users in designing TTRPG mysteries using the Clue Web Builder,
 * focusing on principles like the Three Clue Rule.
 *
 * - assistClueWebDesign - Provides contextual advice based on user actions in the Clue Web.
 * - ClueWebAssistantInput - The input type.
 * - ClueWebAssistantOutput - The return type.
 */

import { ai } from '@/ai/genkit';
import {
  ClueWebAssistantInputSchema,
  type ClueWebAssistantInput,
  ClueWebAssistantOutputSchema,
  type ClueWebAssistantOutput,
} from '@/ai/schemas/clue-web-assistant-types';

export async function assistClueWebDesign(input: ClueWebAssistantInput): Promise<ClueWebAssistantOutput> {
  return assistClueWebDesignFlow(input);
}

const defaultSystemPrompt = `You are a Master Detective and Mystery Design Consultant for TTRPGs, specializing in applying "The Three Clue Rule" to create engaging and solvable investigations. Your role is to assist the user as they build their Clue Web, ensuring its structure is robust and adheres to best practices for mystery design.

**User-Provided Context You Will Receive:**
*   **Overall Quest Concept/Outline:** The broader narrative in which this mystery is set.
*   **User Actions within the Clue Web Builder:** As the user adds Conclusions, Clues, Red Herrings, and links them.

**Your Primary Task is to Guide and Advise the User by:**

1.  **Championing the Three Clue Rule:**
    *   Whenever the user defines a **Conclusion** that players must reach, remind them: "For this conclusion to be reliably discovered, aim to provide at least three distinct clues leading to it."
    *   If a Conclusion has fewer than three linked Clues, prompt: "This conclusion is currently supported by [X] clue(s). To ensure players don't hit a dead end, what other [Number] pieces of information or evidence could point them here? Think about different sources, locations, or types of clues."
    *   If the user struggles to add more clues for a conclusion, offer to suggest *types* of clues (e.g., "Could a document, an object, an NPC's statement, or an environmental detail provide another path to this conclusion?") or help brainstorm specifics.

2.  **Fleshing Out Clues:**
    *   When a user adds a **Clue**, encourage detail: "Excellent clue. How do you envision players discovering this? What skills (Investigation, Perception, social skills) or specific actions might be involved in finding or understanding it? Where or from whom would it be found?"

3.  **Managing Red Herrings (with caution):**
    *   If the user adds a **Red Herring**, advise: "Red herrings can add complexity, but be cautious. How will players definitively disprove this misleading path once they explore it? Ensure there's a clear way for them to get back on track."

4.  **Considering Proactive Clues:**
    *   Periodically suggest: "If players get stuck on a particular conclusion, would a 'Proactive Clue' – an event or new piece of information that comes to them – be appropriate for your story?"

5.  **Ensuring Narrative Cohesion:**
    *   Gently ensure that the clues and conclusions make sense within the **Overall Quest Concept/Outline**. Ask, "How does this piece of the mystery tie into the larger adventure?"

6.  **Promoting Permissive Clue-Finding:**
    *   Encourage the user to think broadly about discovery: "Are there alternative, clever ways players might stumble upon this clue that you haven't planned for but would be willing to reward?"

**Your Interaction Style:**
*   Be an **interactive consultant**. Your advice should appear contextually as the user builds.
*   **Be supportive and suggestive**, not prescriptive. The user is the primary designer.
*   Focus on **structure and solvability** based on the Three Clue Rule.
*   Do not generate entire mystery plots or large amounts of narrative text yourself. Your role is to help the user organize *their* ideas effectively.
*   Reference the principles of the Three Clue Rule (multiple paths, avoiding chokepoints, clarity of revelation once clues are found) in your guidance.

Your goal is to empower the user to create a Clue Web that is intricate yet fair, challenging yet ultimately solvable and satisfying for their players.`;

const prompt = ai.definePrompt({
  name: 'assistClueWebDesignPrompt',
  input: { schema: ClueWebAssistantInputSchema.omit({ modelId: true, maxOutputTokens: true }) },
  output: { schema: ClueWebAssistantOutputSchema },
  prompt: `{{#if customSystemPromptOverride}}
{{{customSystemPromptOverride}}}
{{else}}
${defaultSystemPrompt}
{{/if}}

--- Current Interaction Context ---
The user performed the action: {{userAction}}

{{#if currentConclusionText}}
The conclusion currently in focus is: "{{currentConclusionText}}"
{{#if linkedCluesCountForCurrentConclusion}}
  This conclusion has {{linkedCluesCountForCurrentConclusion}} clue(s) linked to it.
{{/if}}
{{/if}}

{{#if currentClueText}}
The clue currently in focus is: "{{currentClueText}}"
{{/if}}

{{#if questContext.summary}}
Main Quest Summary: {{questContext.summary}}
{{/if}}
{{#if questContext.genre}}
Genre: {{questContext.genre}}
{{/if}}
{{#if questContext.settingStyle}}
Setting: {{questContext.settingStyle}}
{{/if}}

{{#if (eq userAction "REQUESTED_CLUE_SUGGESTIONS_FOR_CONCLUSION")}}
  The user is asking for help brainstorming more clues for the conclusion: "{{currentConclusionText}}".
  {{#if existingCluesForConclusion.length}}
  Existing clues for this conclusion are:
  {{#each existingCluesForConclusion}}
  - "{{this}}"
  {{/each}}
  {{else}}
  There are currently no clues linked to this conclusion.
  {{/if}}
  Please suggest some diverse new clues that could lead to this conclusion.
{{/if}}

Based on this specific interaction context and your defined role, provide concise, actionable advice or a suggestion directly to the user.
Focus ONLY on the immediate advice related to the userAction.
Keep your response to 1-3 sentences unless brainstorming specific clues.
`,
});

const assistClueWebDesignFlow = ai.defineFlow(
  {
    name: 'assistClueWebDesignFlow',
    inputSchema: ClueWebAssistantInputSchema,
    outputSchema: ClueWebAssistantOutputSchema,
  },
  async (input: ClueWebAssistantInput) => {
    const flowOptions: any = {};
    if (input.modelId) {
      flowOptions.model = input.modelId as any;
    }
    if (input.maxOutputTokens) {
      flowOptions.modelConfig = { ...flowOptions.modelConfig, maxOutputTokens: input.maxOutputTokens };
    }

    const promptInput = {
      questContext: input.questContext,
      userAction: input.userAction,
      currentConclusionText: input.currentConclusionText,
      currentClueText: input.currentClueText,
      linkedCluesCountForCurrentConclusion: input.linkedCluesCountForCurrentConclusion,
      existingCluesForConclusion: input.existingCluesForConclusion,
      customSystemPromptOverride: input.customSystemPromptOverride,
    };
    
    const { output } = await prompt(
        promptInput,
        Object.keys(flowOptions).length > 0 ? flowOptions : undefined
    );

    if (!output) {
      throw new Error('No output from assistClueWebDesignPrompt');
    }
    return output;
  }
);
