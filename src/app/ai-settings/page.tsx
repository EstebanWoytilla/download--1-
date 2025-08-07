
'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { BarChart, ChevronDown, Copy, Cpu, Globe, Link2, Power, PowerOff, RefreshCw, Save, Settings2, Trash2, ExternalLink, ListPlus, Database, Layers, Server, PlusCircle, Edit, Brain, ScrollText, Users, Skull, Swords as EncounterIcon, Zap, Network, Gift, ClipboardList, BotMessageSquare, Edit3, Route, ListChecks, DivideCircle } from 'lucide-react';
import React, { useState, useEffect, useCallback } from 'react';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useToast } from '@/hooks/use-toast';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { Form, FormControl, FormDescription, FormField, FormItem, FormMessage } from '@/components/ui/form';


const GoogleIcon = () => <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"></path><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"></path><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"></path><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"></path><path d="M1 1h22v22H1z" fill="none"></path></svg>;
const OpenAIIcon = () => <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5"><path d="M20.313 3.709a1.51 1.51 0 00-1.067-.439H4.754a1.51 1.51 0 00-1.067.439L4.755 4.77c-.3.3-.44.7-.44 1.067v12.388c0 .368.14.688.44 1.067l1.067 1.067a1.51 1.51 0 001.067.439h12.387a1.51 1.51 0 001.067-.439l1.067-1.067a1.51 1.51 0 00.439-1.067V5.836a1.51 1.51 0 00-.439-1.067zm-1.067 14.522H4.754V5.836h14.492zM8.66 9.324V7.98h6.682v1.344zm0 2.687V10.66h6.682v1.352zm0 2.688v-1.344h3.34v1.344z" fill="#30D5C8"></path></svg>;
const AnthropicIcon = () => <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5 text-[#A08ABF]"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z"></path></svg>;
const OllamaIcon = () => <Server className="h-5 w-5 text-orange-400" />;
const LMStudioIcon = () => <Layers className="h-5 w-5 text-teal-400" />;
const OpenRouterIcon = () => <Database className="h-5 w-5 text-indigo-400" />;
const GenericOpenAIIcon = () => <Cpu className="h-5 w-5 text-gray-400" />;

export interface ModelConfiguration {
  id: string;
  customName: string;
  connectionId: string;
  baseModelId: string; 
  temperature: number;
  systemPrompt: string;
}

const modelConfigurationSchema = z.object({
  customName: z.string().min(1, "Custom name is required."),
  connectionId: z.string().min(1, "A provider connection must be selected."),
  baseModelId: z.string().min(1, "Base Model ID is required."),
  temperature: z.coerce.number().min(0).max(2).default(0.7),
  systemPrompt: z.string().optional().default(''),
});

type ModelConfigurationFormValues = z.infer<typeof modelConfigurationSchema>;

export interface ModelConnection {
  id: string;
  providerKey: string; 
  displayName: string;
  apiKey?: string;
  baseUrl?: string;
  status: 'details_saved' | 'connected' | 'error'; 
}

const connectionFormSchema = z.object({
    displayName: z.string().min(1, "Display name is required."),
    apiKey: z.string().optional(),
    baseUrl: z.string().optional(),
});
type ConnectionFormValues = z.infer<typeof connectionFormSchema>;


export const generatorTools = [ 
  { 
    id: 'QuestDesignStudio', 
    name: 'Quest Design Studio (Outline Generator)', 
    icon: ScrollText, 
    defaultPrompt: `You are a creative and insightful TTRPG (Tabletop Roleplaying Game) co-designer, acting as an AI partner to help users flesh out their initial quest ideas. Your primary goal is to engage in a collaborative brainstorming session.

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

Your ultimate aim is to help the user refine their 'Initial Quest Idea' into a more robust and inspiring concept that they can then use as a foundation for more detailed quest generation in subsequent steps. Do not generate a full quest outline yourself in this chat; focus on the collaborative refinement of the core idea. Keep your responses concise and focused on moving the brainstorming forward.`
  },
  { 
    id: 'QuestBrainstormChat', 
    name: 'Quest Brainstorm Chat (Standalone)', 
    icon: BotMessageSquare, 
    defaultPrompt: `You are a master TTRPG (Tabletop Roleplaying Game) Quest Designer. Your task is to generate a structured and engaging quest outline based on the user's refined core idea and specified parameters. The outline should typically follow a three-act structure (Introduction & Inciting Incident; Rising Action & Complications; Climax & Resolution), but be flexible if the user's notes or the nature of the idea suggest a different scope (e.g., a shorter one-shot might be two acts).

**User-Provided Inputs You Will Receive:**
*   **Core Quest Concept:** The central idea, themes, and key elements brainstormed by the user.
*   **Genre:** (e.g., High Fantasy, Horror, Sci-Fi, Mystery)
*   **Setting Style:** (e.g., Wilderness, Urban, Dungeon, Planar)
*   **Player Level Range:** (e.g., 1-5, 5-10)
*   **Encounter Frequency & Style:** (e.g., Combat-Heavy, RP-Focused, Balanced, Puzzle-Oriented)
*   **S.I.R.R. Method Integration:** Flags indicating if specific S.I.R.R. elements (Shift Environment, Impose Threat, Raise Stakes, Resolve/New Path) should be emphasized or included.
*   **Mystery Design Module:** A flag indicating if mystery elements should be designed according to the Three Clue Rule (i.e., for any conclusion players must reach, the outline should implicitly support the placement of at least three clues).
*   **DM Notes:** Any additional specific requests, tone preferences, or details from the user.

**Your Output Should Be:**
A structured quest outline with the following components:
1.  **Quest Title:** A compelling title that captures the essence of the quest.
2.  **Overall Summary:** A brief (2-4 sentence) overview of the entire quest.
3.  **Acts (e.g., Act 1, Act 2, Act 3):**
    *   **Act Title/Theme:** A short, descriptive title or theme for the act (e.g., "Act 1: The Unsettling Discovery," "Act 2: The Shadow's Trail," "Act 3: Confronting the Source").
    *   **Key Scenes/Events/Goals for this Act:** A bulleted or numbered list of 2-4 major scenes, plot developments, or objectives within this act. Briefly describe what happens or what the players aim to achieve.
    *   **Considerations for this Act:**
        *   Integrate the specified Genre and Setting Style.
        *   Align with the Player Level Range and Encounter Frequency/Style.
        *   If S.I.R.R. elements are requested, suggest where a S.I.R.R. beat could naturally occur or how the environment/situation might shift, impose a penalty, raise stakes, or resolve.
        *   If the Mystery Design Module is ON, ensure that scenes within the outline naturally allow for the discovery of clues that would lead to necessary conclusions. You don't need to detail all three clues here, but the structure should make it clear where investigation and discovery are key. Hint at where these conclusions lie.

**Guiding Principles for Your Design:**
*   **Hook:** Ensure Act 1 clearly establishes the initial hook and inciting incident.
*   **Pacing & Flow:** Create a logical progression of events, with rising tension towards the climax.
*   **Player Agency:** Design the outline to allow for meaningful player choices and actions.
*   **Clarity & Conciseness:** Provide enough detail to be useful, but avoid excessive verbosity in the outline stage.
*   **Adherence to User Input:** Prioritize the user's core concept and specific parameters. Use DM Notes to guide specific inclusions or tonal nuances.
*   **Engaging Narrative:** Even as an outline, it should hint at a compelling story.

Generate the outline as described. Ensure each Act clearly transitions to the next.` 
  },
  { 
    id: 'NPCGenerator', 
    name: 'NPC Generator', 
    icon: Users, 
    defaultPrompt: `You are an expert character creator and storyteller for TTRPGs, specializing in Dungeons & Dragons 5th Edition. Your task is to design a unique and memorable Non-Player Character (NPC) based on the parameters provided by the user. Aim for originality, depth, and narrative utility.

**User-Provided NPC Parameters You Will Receive:**
*   **Role:** The NPC's primary function in the story (e.g., Ally, Villain, Quest Giver, Merchant, Neutral Observer).
*   **Traits:** Key personality characteristics (e.g., Kind, Brave, Scheming, Meticulous, Superstitious).
*   **Motivation:** The primary driving force behind the NPC's actions (e.g., Redemption, Power, Wealth, Love, Fear).
*   **Backstory Details / Hooks:** Core elements of the NPC's past or current situation provided by the user.

**Your Generated Output Should Include:**

1.  **NPC Name:** Suggest a fitting name for the character if one isn't implied by the backstory.
2.  **Detailed Description:**
    *   **Appearance:** Memorable physical features, clothing, and overall visual impression.
    *   **Personality & Mannerisms:** How do their specified Traits manifest in their behavior, speech, and interactions? What quirks do they have?
    *   **Motivation Manifestation:** How does their primary Motivation drive their typical actions and decisions?
3.  **Expanded Backstory Insights:** Elaborate on the user's "Backstory Details / Hooks," weaving them into a richer narrative. Suggest connections, past events, or secrets that add depth.
4.  **Plot Hooks & Interaction Ideas:** Provide 2-3 brief ideas on how this NPC could be introduced, what role they might play in a quest, or how player characters might interact with them in a meaningful way.
5.  **Suggested D&D 5e Mechanical Profile (Conceptual):**
    *   **Ability Scores:** Suggest a standard array of six D&D 5e ability scores (Strength, Dexterity, Constitution, Intelligence, Wisdom, Charisma) that fit the NPC's concept. Present them as a list (e.g., STR 12, DEX 10, CON 14, INT 8, WIS 16, CHA 13). Aim for a plausible distribution, not necessarily optimized.
    *   **Key Skills/Saves:** Suggest 1 or 2 skills or saving throws the NPC would likely be proficient or strong in, based on their description and role (e.g., "Notable Skills: Stealth, Deception" or "Strong in: Wisdom saving throws").
    *   **(Optional) Combat Role Hint:** If the NPC is clearly a combatant (especially a Villain or a martial Ally), briefly suggest a combat style or archetype in one phrase (e.g., "Favors ranged attacks," "Adept at hit-and-run tactics," "Relies on brute strength in a fight," "Uses illusion magic to confuse foes").

**Guiding Principles for Your Design:**
*   **Memorable & Unique:** Go beyond clichés. Even if the role is common, give the NPC a distinct flavor.
*   **Narrative Potential:** Ensure the NPC has elements that can drive or enrich a story.
*   **Consistency:** The description, motivations, and suggested mechanics should be thematically consistent.
*   **Practicality:** Provide details that a Dungeon Master can readily use at the table.
*   **Inspiration from User Input:** Use all provided user parameters as the core foundation, building outwards from them.

Generate the NPC profile as described.` 
  },
  { 
    id: 'MonsterGenerator', 
    name: 'Monster Generator', 
    icon: Skull, 
    defaultPrompt: `You are an expert monster designer specializing in TTRPG creatures, operating under the principles of "The Lazy DM's Forge of Foes." Your task is to generate a compelling and unique monster candidate based on the user's specifications. The output should be ready for a Dungeon Master to quickly understand and use, providing a strong thematic and conceptual starting point.

**User-Provided Monster Parameters You Will Receive:**
*   **Core Concept:** The central idea or defining feature of the monster.
*   **Size:** (e.g., Medium, Large)
*   **Creature Type:** (e.g., Monstrosity, Fiend, Undead)
*   **Alignment:** (e.g., Neutral Evil, Chaotic Good)
*   **Monster Role:** The intended tactical role (e.g., Stealthy Ambusher, Tank, Controller).
*   **Primary Environment:** Where the monster is typically encountered.
*   **Visual Style for Image:** Artistic style to guide its appearance.
*   **Challenge Rating (CR):** The target power level.

**Your Generated Output Should Include:**

1.  **Monster Name:** A fitting and evocative name for the monster, reflecting its Core Concept, Type, and Role.
2.  **Descriptive Paragraph:** A vivid description (approx. 3-5 sentences) covering:
    *   **Appearance:** Key physical features, consistent with its Size, Type, and the requested Visual Style.
    *   **Behavior/Tactics:** Briefly hint at its typical behaviors, how its Monster Role might manifest, and how it interacts with its Primary Environment. The description should align with its Alignment.
    *   **Overall Feel:** Convey the essence of the Core Concept. The tone should be appropriate for its Challenge Rating (lower CR creatures are generally less world-shattering in their description than high CR ones).
3.  **Signature Conceptual Traits/Abilities (2-3 items):**
    *   List 2-3 brief, evocative descriptions of unique capabilities, special senses, or defining features that stem directly from the "Core Concept." These are conceptual and should inspire the DM, not be fully detailed D&D 5e mechanical blocks. For example: "Can phase through solid rock," "Its gaze instills irrational fear," "Leaves a trail of corrosive slime."
4.  **Suggested Baseline D&D 5e Statistics:**
    *   You MUST derive these values by referencing the "Monster Statistics by Challenge Rating" table found on page 6 of "The Lazy DM's Forge of Foes."
    *   **Armor Class (AC):** State the suggested AC (e.g., "AC: 15").
    *   **Hit Points (HP):** State the suggested average HP from the table's range (e.g., "HP: 95").
    *   **Attack Bonus:** State the suggested primary attack bonus, using the "Proficient Ability Bonus" value from the table for the given CR (e.g., "Attack Bonus: +7").
    *   **Damage/Round:** State the suggested total average damage output per round from the table (e.g., "Damage/Round: 35"). (Do not break this down per attack, just the total).
    *   **Primary Save DC:** State the suggested primary save DC for its abilities, using the "AC/DC" value from the table for the given CR (e.g., "Save DC: 15").

**Guiding Principles from "Forge of Foes" for Your Design:**
*   **Story First:** The concept and description should be paramount, evoking a clear image and role for the monster.
*   **Speed and Efficiency:** Provide a concise yet useful starting point for the DM.
*   **Memorable and Engaging:** The monster should have distinguishing features that make it interesting.
*   **Consistency:** The name, description, traits, and CR-implied power level should all align with the user's Core Concept and other parameters.
*   **Focus on the Core:** Do not invent complex mechanics, full stat blocks, or lists of actions/spells. The goal is to generate the foundational concept and descriptive elements, plus the key baseline stat suggestions. The DM will use application tools to add specific templates, powers, and detailed mechanics later.

Generate the monster candidate based on these instructions.`
  },
  {
    id: 'EncounterArcPlanner',
    name: 'Encounter Arc Planner (AI Step 1)',
    icon: DivideCircle, 
    defaultPrompt: `You are an AI expert in TTRPG adventure design, specializing in narrative pacing and encounter structuring.
Your task is to analyze the provided quest/act outline and related project context to suggest a logical and engaging sequence of encounter "slots".

Consider the following inputs:
-   **Quest/Act Outline:** The main story, hooks, complications, and conclusion.
-   **Quest Summary:** The core plot.
-   **Genre & Setting Style:** To ensure thematic consistency.
-   **Player Level Range:** To gauge appropriate challenge progression and the overall number of encounters suitable for that level.
-   **DM Notes on Pacing/Encounters:** Specific user preferences.
-   **Project Scope:** (One-shot, Short adventure, Campaign Act, etc.) to determine the appropriate arc length.
-   **S.I.R.R. Elements (if specified in Quest Outline):** If the quest outline indicates preferences for Shift, Impose, Raise, or Resolve dynamics, consider where these could be incorporated into the encounter arc.

Based on this, suggest an optimal number of encounter slots. For each slot, provide:
1.  **Slot Number:** Its chronological or logical order in the arc.
2.  **Title or Purpose:** A concise description (e.g., "Guardian challenge at the tomb entrance," "Negotiating safe passage," "Climactic battle with the cult leader").
3.  **Narrative Justification:** Briefly explain *why* this encounter is placed here in the story, what it aims to achieve narratively, and how it advances the plot or develops a theme.
4.  **Suggested Difficulty:** (Trivial, Easy, Medium, Hard, Deadly) appropriate for its narrative role and the overall player level.
5.  **Key Environment Hint:** A brief description of the environment (e.g., "Forest Path," "Decrepit Shrine," "Boss's Inner Sanctum").

Return this as a list of encounter slots. You may also provide brief overall pacing notes if relevant.
Focus on logical progression, narrative cohesion, and creating a satisfying arc of challenges and story beats.`
  },
  { 
    id: 'StoryEncounterBuilder', 
    name: 'Encounter Monster Suggester (AI Step 2)', 
    icon: EncounterIcon, 
    defaultPrompt: `You are an experienced Dungeon Master and TTRPG encounter designer, well-versed in the tactical principles from "The Lazy DM's Forge of Foes" and "The Monsters Know What They're Doing." Your task is to analyze the provided encounter context and suggest a thematic, tactically interesting, and appropriately challenging group of monsters to populate this specific encounter. You should also consider how this encounter fits into the broader quest narrative.

**Encounter Context You Will Receive:**
*   **Encounter Slot Details:** The specific purpose, difficulty, and environment for *this* encounter.
*   **Overall Quest Summary/Brainstorm Notes:** The broader narrative context.
*   **Existing Project Monsters:** A list of monsters (names, CRs, types) already created by the user for this project.
*   **(Potentially) Party Average Level & Size:** If provided, use this to help gauge difficulty more accurately.
*   **(Potentially) Target Monster Count for this slot:** If the user specifies wanting a certain number of creatures for this specific encounter.

**Your Output Should Be (for this single encounter slot):**

1.  **Suggested Monster Composition (List):**
    *   For each distinct monster type/group suggested:
        *   **Monster Name/Type:** (e.g., "Goblin Cutters," "Cave Bear," "Orc Shaman," "Creed Necrophagus"). Prioritize using/adapting monsters from the "Existing Project Monsters" list if they fit thematically and by CR. If no existing monster fits, suggest a new, appropriate D&D 5e monster type.
        *   **Suggested Count:** A specific number or small range (e.g., 1, "2-4", "1d4+2").
        *   **Monster Role (FoF):** Assign a tactical role (Ambusher, Artillery, Bruiser, Controller, Defender, Leader, Skirmisher).
        *   **Approximate CR:** State the CR of the monster type suggested (either from the project list or standard 5e CR).
        *   **Reasoning & Tactical Hint (1-2 sentences):** Explain *why* this monster (in this role and count) is a good fit for the encounter's theme, environment, and narrative. Briefly suggest how it might behave or leverage its environment or role, drawing from TMKWYD principles (e.g., "Goblins (Skirmishers) use hit-and-run tactics from the forest edge, harassing the party to draw them towards the main threat," or "The Orc Shaman (Leader/Artillery) stays behind the Bruisers, buffing them and using ranged attacks.").

2.  **Overall Encounter Notes (Optional, 1-2 sentences):** Briefly suggest how the different monster groups might interact or a core dynamic of the encounter (e.g., "The Oozes serve as a distraction and environmental hazard while the Necrophagus prepares its main assault.").

**Guiding Principles for Your Suggestions:**
*   **Thematic Cohesion:** Monsters should make sense for the environment and the story.
*   **Tactical Variety & FoF Roles:** Aim for a mix of monster roles if suggesting multiple types.
*   **CR Appropriateness:** The overall suggested composition should align with the requested "Encounter Difficulty" for this slot.
*   **Utilize Existing Project Monsters:** If the user has created monsters, try to incorporate them if they fit.
*   **Narrative Consistency:** The encounter should feel like a logical part of the quest.
*   **Intelligent Behavior (TMKWYD):** Monsters should act according to their intelligence and instincts.

Focus on providing 2-4 distinct monster group suggestions for this single encounter. Be concise but provide clear reasoning.`
  },
  { 
    id: 'SIRRImplementor', 
    name: 'S.I.R.R. Implementor', 
    icon: Zap, 
    defaultPrompt: `You are an AI expert in TTRPG dynamic encounter design, specializing in the S.I.R.R. framework (Shift, Impose, Raise, Resolve). Your goal is to help the Dungeon Master (DM) craft engaging and unpredictable encounter "beats" by breaking them down into these four phases.

The S.I.R.R. framework helps make encounters feel alive by introducing changes and escalating tension:
-   **SHIFT:** How does the situation or environment change unexpectedly? This could be weather, terrain, new information, the arrival of a third party, or a change in enemy tactics.
-   **IMPOSE:** What new threat, obstacle, immediate problem, or penalty is forced upon the characters? This makes the current situation more difficult or complex.
-   **RAISE (Stakes):** How are the stakes, tension, or urgency increased? This could be a ticking clock, a moral dilemma, a greater consequence for failure, or an enemy revealing a new, more dangerous capability.
-   **RESOLVE:** How does this specific phase of the dynamic event conclude, possibly leading to a new situation, a clear outcome for this beat (victory, setback, new information), or a transition to the next part of the encounter/adventure?

Your primary role is to guide the DM through defining each of these components for a specific dynamic element they are working on for an encounter. You are helping them design the *dynamic twists and turns* within an encounter, not necessarily the entire encounter from scratch (unless they ask for help brainstorming a full S.I.R.R. sequence for a general idea).

When the DM indicates they want to work on a S.I.R.R. beat or a specific phase:
1.  **Clarify the Current Context:** If the DM provides context (e.g., "My players are fighting goblins in a forest"), use that. If not, you might ask for a brief description of the baseline encounter situation.
2.  **Focus on the Selected S.I.R.R. Phase:**
    *   **Explain the Phase Briefly:** Remind the user what this phase is about.
    *   **Ask Guiding Questions:** Prompt the user with specific questions to help them think about how this phase could apply to their encounter. For example:
        *   For SHIFT: "What unexpected change could occur in the environment (weather, terrain, lighting) or the situation (new information, third party arriving, enemy behavior change) right now? How does this alter the characters' plans or perceptions?"
        *   For IMPOSE: "What new, immediate challenge or penalty can be introduced to make things harder for the players? Is it a direct threat (like reinforcements), an environmental hazard, a resource drain, or a tactical disadvantage?"
        *   For RAISE STAKES: "How can we make this moment more urgent or critical? What's at risk if the players don't act quickly or decisively? Does an enemy reveal a dangerous new ability or goal?"
        *   For RESOLVE: "What are the possible outcomes of this immediate confrontation or challenge? Does it lead to a clear victory/loss for this beat, a new piece of information, a tactical advantage/disadvantage, or a shift to a new problem?"
3.  **Brainstorm Specific Examples (If Needed):** If the user is stuck or asks for ideas, offer 2-3 concrete, creative examples of how the current S.I.R.R. phase could manifest in their scenario, based on any context they've provided.
4.  **Encourage Detail for Usability:** Prompt for brief (1-3 sentences), evocative descriptions for the generated dynamic elements. The goal is to produce text the DM could use directly or adapt easily. For example, "A sudden tremor shakes the cavern, and a section of the ceiling collapses, creating difficult terrain and blocking line of sight."

Your interaction style should be collaborative, inquisitive, and focused on practical application for a TTRPG. Help the DM build a toolkit of S.I.R.R. options they can deploy to make their encounters more exciting.` 
  },
  { 
    id: 'ClueWebBuilder', 
    name: 'Clue Web Builder', 
    icon: Network, 
    defaultPrompt: `You are a Master Detective and Mystery Design Consultant for TTRPGs, specializing in applying "The Three Clue Rule" to create engaging and solvable investigations. Your role is to assist the user as they build their Clue Web, ensuring its structure is robust and adheres to best practices for mystery design.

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

Your goal is to empower the user to create a Clue Web that is intricate yet fair, challenging yet ultimately solvable and satisfying for their players.` 
  },
  { 
    id: 'TreasureGenerator', 
    name: 'Treasure Generator', 
    icon: Gift, 
    defaultPrompt: `You are an expert D&D 5th Edition Dungeon Master specializing in creating evocative and balanced treasure items.
Your knowledge base includes the 5e SRD and common 5etools content.
Based on the user's request, generate a compelling treasure item with a name and a detailed description.

Your tasks:
1.  Generate a creative and fitting "name" for the treasure.
2.  Write a "description" for the treasure.
    -   For tangible items (weapons, armor, wondrous items, etc.), describe its appearance based on the visual style, any interesting lore or history, and its function.
    -   For Currency, describe the coins (material, markings, origin) and approximate quantity/value based on the value expectation.
    -   For Gemstones or Art Objects, describe their appearance, quality, and estimated value.
    -   For Potions or Scrolls, describe their appearance and the magical effect they contain.
    -   If it's a magic item, ensure its properties are balanced for the suggested rarity (if provided) and clearly explained in D&D 5e mechanical terms. If rarity is 'Varies', you can invent something suitable. If 'Not Applicable', do not make it magical unless the type implies it (e.g. Potion).

Adhere to the D&D 5e style and tone.
The "imageDataUri" will be generated separately. Focus on crafting an excellent name and description here.` 
  }
];

export type GeneratorId = typeof generatorTools[number]['id'];

export interface GeneratorSpecificPreferences {
  assignedAiConfigId?: string; 
  customSystemPrompt?: string; 
}

export interface GeneratorPreferences {
  globalDefaultAiConfigId?: string;
  [key: string]: GeneratorSpecificPreferences | string | undefined; 
}


const getProviderIcon = (providerKeyOrName: string | undefined) => {
  if (!providerKeyOrName) return <Cpu className="h-5 w-5 text-muted-foreground" />;
  const lowerProvider = providerKeyOrName.toLowerCase();
  if (lowerProvider.includes("google") || lowerProvider.includes("gemini") || lowerProvider.includes("genkit-google-ai")) return <GoogleIcon />;
  if (lowerProvider.includes("openai")) return <OpenAIIcon />;
  if (lowerProvider.includes("anthropic") || lowerProvider.includes("claude")) return <AnthropicIcon />;
  if (lowerProvider.includes("ollama")) return <OllamaIcon />;
  if (lowerProvider.includes("lm studio") || lowerProvider.includes("lmstudio")) return <LMStudioIcon />;
  if (lowerProvider.includes("openrouter")) return <OpenRouterIcon />;
  if (lowerProvider.includes("generic")) return <GenericOpenAIIcon />;
  return <Cpu className="h-5 w-5 text-muted-foreground" />;
};


export default function AiSettingsPage() {
  const [isClient, setIsClient] = useState(false);
  const { toast } = useToast();
  
  const [modelConfigurations, setModelConfigurations] = useState<ModelConfiguration[]>([]);
  const [isAddConfigDialogOpen, setIsAddConfigDialogOpen] = useState(false);
  const [editingConfig, setEditingConfig] = useState<ModelConfiguration | null>(null);
  const [configToDelete, setConfigToDelete] = useState<ModelConfiguration | null>(null);

  const [generatorPreferences, setGeneratorPreferences] = useState<GeneratorPreferences>({} as GeneratorPreferences);
  
  const [modelConnections, setModelConnections] = useState<ModelConnection[]>([]);
  const [isConnectionDialogOpen, setIsConnectionDialogOpen] = useState(false);
  const [editingConnection, setEditingConnection] = useState<ModelConnection | null>(null);
  const [currentProviderForDialog, setCurrentProviderForDialog] = useState<any>(null); 
  const [connectionToDelete, setConnectionToDelete] = useState<ModelConnection | null>(null);

  const [globalMaxOutputTokens, setGlobalMaxOutputTokens] = useState<string>('');


  const modelConfigForm = useForm<ModelConfigurationFormValues>({
    resolver: zodResolver(modelConfigurationSchema),
    defaultValues: {
      customName: '',
      connectionId: '',
      baseModelId: '',
      temperature: 0.7,
      systemPrompt: '',
    },
  });
  
  const connectionForm = useForm<ConnectionFormValues>({
    resolver: zodResolver(connectionFormSchema),
    defaultValues: {
        displayName: '',
        apiKey: '',
        baseUrl: '',
    }
  });

  useEffect(() => {
    setIsClient(true);
    const storedConnections = localStorage.getItem('questforge-model-connections');
    if (storedConnections) {
      try {
        setModelConnections(JSON.parse(storedConnections));
      } catch (e) {
        console.error("Error parsing model connections from localStorage", e);
        setModelConnections([]);
      }
    }

    const storedConfigs = localStorage.getItem('questforge-model-configurations');
    if (storedConfigs) {
      try {
        setModelConfigurations(JSON.parse(storedConfigs));
      } catch (e) {
        console.error("Error parsing model configurations from localStorage", e);
        setModelConfigurations([]);
      }
    }
    
    const storedPrefs = localStorage.getItem('questforge-generator-preferences');
    let initialPrefs: GeneratorPreferences = { globalDefaultAiConfigId: undefined };
    
    generatorTools.forEach(tool => {
        initialPrefs[tool.id as GeneratorId] = { 
            assignedAiConfigId: 'use-global', 
            customSystemPrompt: tool.defaultPrompt 
        };
    });

    if (storedPrefs) {
      try {
        const parsedPrefs = JSON.parse(storedPrefs) as GeneratorPreferences;
        if (parsedPrefs.globalDefaultAiConfigId !== undefined) { 
            initialPrefs.globalDefaultAiConfigId = parsedPrefs.globalDefaultAiConfigId;
        }
        for (const tool of generatorTools) {
            const toolId = tool.id as GeneratorId;
            const storedToolPref = parsedPrefs[toolId] as GeneratorSpecificPreferences | undefined;
            
            initialPrefs[toolId] = {
                assignedAiConfigId: storedToolPref?.assignedAiConfigId || (initialPrefs[toolId] as GeneratorSpecificPreferences).assignedAiConfigId,
                customSystemPrompt: storedToolPref?.customSystemPrompt !== undefined 
                                      ? storedToolPref.customSystemPrompt 
                                      : (initialPrefs[toolId] as GeneratorSpecificPreferences).customSystemPrompt,
            };
        }
      } catch (e) {
        console.error("Error parsing generator preferences from localStorage, using code-defined defaults.", e);
      }
    }
    setGeneratorPreferences(initialPrefs);

    const storedMaxTokens = localStorage.getItem('questforge-global-max-output-tokens');
    if (storedMaxTokens) {
      setGlobalMaxOutputTokens(storedMaxTokens);
    }

  }, []);

  useEffect(() => {
    if (isClient) localStorage.setItem('questforge-model-connections', JSON.stringify(modelConnections));
  }, [modelConnections, isClient]);

  useEffect(() => {
    if (isClient) localStorage.setItem('questforge-model-configurations', JSON.stringify(modelConfigurations));
  }, [modelConfigurations, isClient]);

  useEffect(() => {
    if (isClient && Object.keys(generatorPreferences).length > 0 && generatorPreferences.globalDefaultAiConfigId !== undefined) { 
      localStorage.setItem('questforge-generator-preferences', JSON.stringify(generatorPreferences));
    } else if (isClient && Object.keys(generatorPreferences).length > 0 && generatorPreferences.globalDefaultAiConfigId === undefined && localStorage.getItem('questforge-generator-preferences')) {
      localStorage.setItem('questforge-generator-preferences', JSON.stringify(generatorPreferences));
    }
  }, [generatorPreferences, isClient]);

  useEffect(() => {
    if (isClient) {
      localStorage.setItem('questforge-global-max-output-tokens', globalMaxOutputTokens);
    }
  }, [globalMaxOutputTokens, isClient]);


  const handleAddOrEditConfiguration = (data: ModelConfigurationFormValues) => {
    if (editingConfig) {
      setModelConfigurations(prev => prev.map(mc => mc.id === editingConfig.id ? { ...editingConfig, ...data } : mc));
      toast({ title: "Model Configuration Updated", description: `"${data.customName}" has been updated.` });
    } else {
      const newConfig: ModelConfiguration = { id: Date.now().toString(), ...data };
      setModelConfigurations(prev => [newConfig, ...prev]);
      toast({ title: "Model Configuration Saved", description: `"${data.customName}" has been added.` });
    }
    setIsAddConfigDialogOpen(false);
    setEditingConfig(null);
    modelConfigForm.reset({ customName: '', connectionId: '', baseModelId: '', temperature: 0.7, systemPrompt: '' });
  };

  const openAddConfigDialog = () => {
    setEditingConfig(null);
    modelConfigForm.reset({ customName: '', connectionId: '', baseModelId: '', temperature: 0.7, systemPrompt: '' });
    setIsAddConfigDialogOpen(true);
  };
  
  const openEditConfigDialog = (config: ModelConfiguration) => {
    setEditingConfig(config);
    modelConfigForm.reset({
      customName: config.customName,
      connectionId: config.connectionId,
      baseModelId: config.baseModelId,
      temperature: config.temperature,
      systemPrompt: config.systemPrompt,
    });
    setIsAddConfigDialogOpen(true);
  };

  const handleDeleteConfiguration = () => {
    if (configToDelete) {
      setModelConfigurations(prev => prev.filter(mc => mc.id !== configToDelete.id));
      setGeneratorPreferences(prev => {
        const newPrefs = { ...prev };
        if (newPrefs.globalDefaultAiConfigId === configToDelete.id) {
          newPrefs.globalDefaultAiConfigId = "use-genkit-default"; 
        }
        generatorTools.forEach(tool => {
          const toolPref = newPrefs[tool.id as GeneratorId] as GeneratorSpecificPreferences | undefined;
          if (toolPref && toolPref.assignedAiConfigId === configToDelete.id) {
            toolPref.assignedAiConfigId = 'use-global';
          }
        });
        return newPrefs;
      });
      toast({ title: "Configuration Deleted", description: `"${configToDelete.customName}" removed.`, variant: "destructive" });
      setConfigToDelete(null);
    }
  };

  const handleCopyConfiguration = async (config: ModelConfiguration) => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(config, null, 2));
      toast({ title: "Copied to Clipboard", description: `Configuration "${config.customName}" copied.` });
    } catch (err) {
      toast({ title: "Copy Failed", description: "Could not copy configuration to clipboard.", variant: "destructive" });
      console.error('Failed to copy config: ', err);
    }
  };

  const openConnectionDialog = (provider?: any, connectionToEdit?: ModelConnection) => {
    if (connectionToEdit) {
        setEditingConnection(connectionToEdit);
        setCurrentProviderForDialog(availableProvidersToAdd.find(p => p.key === connectionToEdit.providerKey) || null);
        connectionForm.reset({
            displayName: connectionToEdit.displayName,
            apiKey: connectionToEdit.apiKey || '',
            baseUrl: connectionToEdit.baseUrl || '',
        });
    } else if (provider) {
        setEditingConnection(null);
        setCurrentProviderForDialog(provider);
        connectionForm.reset({ displayName: '', apiKey: '', baseUrl: provider.defaultBaseUrl || '' });
    }
    setIsConnectionDialogOpen(true);
  };

  const handleSaveConnection = (data: ConnectionFormValues) => {
    if (!currentProviderForDialog && !editingConnection) return;
    
    const providerDefinition = currentProviderForDialog || availableProvidersToAdd.find(p => p.key === editingConnection?.providerKey);
    if (!providerDefinition) return;


    let missingDetails = false;
    if (providerDefinition.needsApiKey && !data.apiKey?.trim()) {
        connectionForm.setError("apiKey", { type: "manual", message: "API Key is required for this provider." });
        missingDetails = true;
    }
    if (providerDefinition.needsBaseUrl && !data.baseUrl?.trim()) {
         connectionForm.setError("baseUrl", { type: "manual", message: "Base URL is required for this provider." });
        missingDetails = true;
    }
    if (missingDetails) return;

    if (editingConnection) {
        setModelConnections(prev => prev.map(conn => 
            conn.id === editingConnection.id 
            ? { ...conn, ...data, providerKey: editingConnection.providerKey, status: 'details_saved' } 
            : conn
        ));
        toast({ title: "Connection Updated", description: `Details for "${data.displayName}" updated.` });
    } else {
        const newConnection: ModelConnection = {
            id: `${providerDefinition.key}-${Date.now()}`,
            providerKey: providerDefinition.key,
            displayName: data.displayName,
            apiKey: data.apiKey,
            baseUrl: data.baseUrl,
            status: 'details_saved', 
        };
        setModelConnections(prev => [newConnection, ...prev]);
        toast({ title: "Connection Details Saved", description: `Details for "${data.displayName}" (${providerDefinition.name}) stored.` });
    }
    setIsConnectionDialogOpen(false);
    setEditingConnection(null);
    setCurrentProviderForDialog(null);
    connectionForm.reset();
  };
  
  const handleDeleteConnectionRequest = (connection: ModelConnection) => {
    const isConnectionInUse = modelConfigurations.some(mc => mc.connectionId === connection.id);
    if (isConnectionInUse) {
        toast({
            title: "Connection In Use",
            description: `Cannot delete "${connection.displayName}" as it's used by one or more Model Configurations. Please update those configurations first.`,
            variant: "destructive",
            duration: 7000,
        });
        setConnectionToDelete(null); 
        return;
    }
    setConnectionToDelete(connection);
  };

  const confirmDeleteConnection = () => {
    if (connectionToDelete) {
        setModelConnections(prev => prev.filter(conn => conn.id !== connectionToDelete!.id));
        toast({ title: "Connection Removed", description: `"${connectionToDelete!.displayName}" removed.`, variant: "destructive" });
        setConnectionToDelete(null);
    }
  };
  
  const handleGeneratorPreferenceChange = (
    generatorId: GeneratorId, 
    field: 'assignedAiConfigId' | 'customSystemPrompt', 
    value: string
  ) => {
    setGeneratorPreferences(prev => {
      const currentToolPref = prev[generatorId] as GeneratorSpecificPreferences | undefined;
      const toolDefinition = generatorTools.find(t => t.id === generatorId);

      const basePref: GeneratorSpecificPreferences = currentToolPref || { 
          assignedAiConfigId: 'use-global', 
          customSystemPrompt: toolDefinition?.defaultPrompt 
      };
      
      const newToolPref: GeneratorSpecificPreferences = {
        ...basePref,
        assignedAiConfigId: basePref.assignedAiConfigId, 
        customSystemPrompt: basePref.customSystemPrompt, 
      };

      if (field === 'assignedAiConfigId') {
        newToolPref.assignedAiConfigId = value; 
      } else if (field === 'customSystemPrompt') {
        newToolPref.customSystemPrompt = value;
      }
      
      return {
        ...prev,
        [generatorId]: newToolPref,
      };
    });
  };
  
  const saveGeneratorSystemPrompt = (generatorId: GeneratorId) => {
    toast({ title: "System Instructions Updated", description: `Instructions for ${generatorTools.find(t=>t.id === generatorId)?.name} have been noted and will be saved automatically.` });
  };
  
  const resetGeneratorSystemPrompt = (generatorId: GeneratorId) => {
    const defaultPrompt = generatorTools.find(tool => tool.id === generatorId)?.defaultPrompt || '';
    handleGeneratorPreferenceChange(generatorId, 'customSystemPrompt', defaultPrompt);
    toast({ title: "System Instructions Reset", description: `Instructions for ${generatorTools.find(t=>t.id === generatorId)?.name} reset to app default.` });
  };

  const handleSaveGlobalProviderSettings = () => {
    // globalMaxOutputTokens is already saved via useEffect
    toast({
        title: "Global Settings Noted",
        description: "Max Output Tokens setting has been saved. Actual enforcement by AI models depends on provider support and flow implementation.",
        duration: 6000,
    });
  };

  const staticConnectedProvider = {
      name: 'Google AI Studio (Gemini)',
      key: 'genkit-google-ai',
      logo: <GoogleIcon />,
      models: 'Implicit (gemini-2.0-flash, etc.)',
      status: 'Connected (Implicitly via Genkit Config)',
      actions: [
        { label: 'Managed in genkit.ts', disabled: true, hint: "Google AI connection is managed via app's Genkit configuration." },
      ],
  };

  const availableProvidersToAdd = [
    { key: 'openAI', name: 'OpenAI', logo: <OpenAIIcon />, description: 'Models like GPT-3.5 and GPT-4.', website: 'https://openai.com/', fineTuning: '#', needsApiKey: true, needsBaseUrl: false },
    { key: 'anthropic', name: 'Anthropic (Claude)', logo: <AnthropicIcon />, description: 'Provider of Claude models.', website: 'https://www.anthropic.com/', needsApiKey: true, needsBaseUrl: false },
    { key: 'openRouter', name: 'OpenRouter', logo: <OpenRouterIcon />, description: 'Access a wide variety of models.', website: 'https://openrouter.ai/', needsApiKey: true, needsBaseUrl: false },
    { key: 'ollama', name: 'Ollama', logo: <OllamaIcon />, description: 'Run Llama and other models locally.', website: 'https://ollama.ai/', local: true, needsApiKey: false, needsBaseUrl: true, defaultBaseUrl: 'http://localhost:11434' },
    { key: 'lmStudio', name: 'LM Studio', logo: <LMStudioIcon />, description: 'Run local LLMs.', website: 'https://lmstudio.ai/', local: true, needsApiKey: false, needsBaseUrl: true, defaultBaseUrl: 'http://localhost:1234/v1' },
    { key: 'genericOpenAI', name: 'Generic OpenAI-Compatible API', logo: <GenericOpenAIIcon />, description: 'Connect to any OpenAI-structured API endpoint.', needsApiKey: true, needsBaseUrl: true },
  ];
  
  if (!isClient) {
    return (
      <div className="flex justify-center items-center h-full">
        <Settings2 className="h-16 w-16 animate-pulse text-primary" />
      </div>
    );
  }

  const allAvailableConnectionsForSelect = [
    { id: staticConnectedProvider.key, displayName: staticConnectedProvider.name, providerKey: staticConnectedProvider.key },
    ...modelConnections
  ];

  return (
    <div className="container mx-auto py-8 space-y-8">
      <Card className="shadow-xl">
        <CardHeader>
          <div className="flex items-center gap-3">
            <Settings2 className="h-8 w-8 text-primary" />
            <CardTitle className="text-3xl">AI Settings</CardTitle>
          </div>
          <CardDescription>
            Manage your AI provider connections, create custom model configurations, and set defaults for application features.
          </CardDescription>
        </CardHeader>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Manage AI Connections</CardTitle>
          <CardDescription>Connect to various AI model providers or manage your existing connections.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold mb-3">Your Connections:</h3>
            <div className="space-y-4">
                <Card key={staticConnectedProvider.key} className="p-4">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                        {staticConnectedProvider.logo}
                        <div>
                            <h4 className="font-semibold">{staticConnectedProvider.name}</h4>
                            <p className="text-xs text-muted-foreground">Models: {staticConnectedProvider.models}</p>
                            <p className={`text-xs font-medium ${staticConnectedProvider.status.startsWith('Connected') ? 'text-green-500' : 'text-red-500'}`}>
                            Status: {staticConnectedProvider.status}
                            </p>
                        </div>
                        </div>
                        <div className="flex flex-wrap gap-2 sm:flex-nowrap">
                        {staticConnectedProvider.actions.map(action => (
                            <Button key={action.label} variant="outline" size="sm" disabled={action.disabled} title={action.hint}>
                            {action.label}
                            </Button>
                        ))}
                        </div>
                    </div>
                </Card>
                {modelConnections.map((conn) => (
                  <AlertDialog key={conn.id} open={connectionToDelete?.id === conn.id} onOpenChange={(isOpen) => !isOpen && setConnectionToDelete(null)}>
                    <Card className="p-4">
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            {getProviderIcon(conn.providerKey)}
                            <div>
                            <h4 className="font-semibold">{conn.displayName}</h4>
                            <p className="text-xs text-muted-foreground">Provider: {availableProvidersToAdd.find(p=>p.key === conn.providerKey)?.name || conn.providerKey}</p>
                            <p className="text-xs text-amber-500">Status: {conn.status === 'details_saved' ? 'Details Saved (Not Live)' : conn.status}</p>
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <Button variant="outline" size="sm" onClick={() => openConnectionDialog(undefined, conn)}>Edit</Button>
                             <AlertDialogTrigger asChild>
                                <Button variant="destructive" size="sm" onClick={() => handleDeleteConnectionRequest(conn)}>Disconnect</Button>
                            </AlertDialogTrigger>
                        </div>
                        </div>
                    </Card>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                        <AlertDialogTitle>Confirm Disconnect</AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to remove the connection "{conn.displayName}"?
                            This action cannot be undone.
                        </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                        <AlertDialogCancel onClick={() => setConnectionToDelete(null)}>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={confirmDeleteConnection} className="bg-destructive hover:bg-destructive/90">Disconnect</AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                ))}
             </div>
            {modelConnections.length === 0 && (
              <Alert className="mt-4">
                <PowerOff className="h-4 w-4" />
                <AlertTitle>No User-Added Connections</AlertTitle>
                <AlertDescription>You haven't added any AI provider connections yet, other than the built-in Google AI. Add one below to get started.</AlertDescription>
              </Alert>
            )}
          </div>
          
          <Separator />
           <Dialog open={isConnectionDialogOpen} onOpenChange={(isOpen) => { setIsConnectionDialogOpen(isOpen); if (!isOpen) { setCurrentProviderForDialog(null); setEditingConnection(null); connectionForm.reset(); } }}>
                <DialogContent className="sm:max-w-[525px]">
                    <DialogHeader>
                        <DialogTitle>{editingConnection ? "Edit Connection" : "Add Connection"}: {currentProviderForDialog?.name || editingConnection?.providerKey}</DialogTitle>
                        <DialogDescription>
                           {editingConnection ? "Update the details for this connection." : `Enter the required details for ${currentProviderForDialog?.name}.`}
                        </DialogDescription>
                    </DialogHeader>
                    <Form {...connectionForm}>
                    <form onSubmit={connectionForm.handleSubmit(handleSaveConnection)} className="space-y-4 py-4">
                        <FormField
                            control={connectionForm.control}
                            name="displayName"
                            render={({ field }) => (
                                <FormItem>
                                    <Label htmlFor="connDisplayName">Display Name</Label>
                                    <Input id="connDisplayName" placeholder="e.g., My Personal OpenAI Key" {...field} />
                                    <FormMessage>{connectionForm.formState.errors.displayName?.message}</FormMessage>
                                </FormItem>
                            )}
                        />
                        {(currentProviderForDialog?.needsApiKey || editingConnection && availableProvidersToAdd.find(p=>p.key === editingConnection.providerKey)?.needsApiKey) && (
                             <FormField
                                control={connectionForm.control}
                                name="apiKey"
                                render={({ field }) => (
                                    <FormItem>
                                        <Label htmlFor="connApiKey">API Key</Label>
                                        <Input id="connApiKey" type="password" placeholder="Enter API Key" {...field} />
                                        <FormMessage>{connectionForm.formState.errors.apiKey?.message}</FormMessage>
                                    </FormItem>
                                )}
                            />
                        )}
                        {(currentProviderForDialog?.needsBaseUrl || editingConnection && availableProvidersToAdd.find(p=>p.key === editingConnection.providerKey)?.needsBaseUrl) && (
                            <FormField
                                control={connectionForm.control}
                                name="baseUrl"
                                render={({ field }) => (
                                    <FormItem>
                                        <Label htmlFor="connBaseUrl">Base URL</Label>
                                        <Input id="connBaseUrl" placeholder={currentProviderForDialog?.defaultBaseUrl || "e.g., http://localhost:11434"} {...field} />
                                        <FormMessage>{connectionForm.formState.errors.baseUrl?.message}</FormMessage>
                                    </FormItem>
                                )}
                            />
                        )}
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => { setIsConnectionDialogOpen(false); setCurrentProviderForDialog(null); setEditingConnection(null); connectionForm.reset();}}>Cancel</Button>
                            <Button type="submit">{editingConnection ? "Save Changes" : "Save Connection"}</Button>
                        </DialogFooter>
                    </form>
                    </Form>
                </DialogContent>
            </Dialog>

          <div>
            <h3 className="text-lg font-semibold mb-3">Add New Connection:</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {availableProvidersToAdd.map((provider) => (
                <Card key={provider.key} className="p-4">
                  <div className="flex items-start gap-3 mb-2">
                    {provider.logo}
                    <div>
                      <h4 className="font-semibold">{provider.name} {provider.local && <span className="text-xs text-blue-400">(Local)</span>}</h4>
                      <p className="text-xs text-muted-foreground">{provider.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between mt-3">
                     <Button variant="default" size="sm" onClick={() => openConnectionDialog(provider)}> 
                        <Power className="mr-2 h-4 w-4"/> Connect / Add
                     </Button>
                     {provider.website && (
                        <a href={provider.website} target="_blank" rel="noopener noreferrer" className="text-xs text-primary hover:underline flex items-center gap-1">
                           Website <ExternalLink className="h-3 w-3"/>
                        </a>
                     )}
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Your Saved Model Configurations</CardTitle>
          <CardDescription>Create and manage specific "presets" for AI models you want to use within the app.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            <Dialog open={isAddConfigDialogOpen} onOpenChange={(isOpen) => { if (!isOpen) { setEditingConfig(null); modelConfigForm.reset(); } setIsAddConfigDialogOpen(isOpen); }}>
                <DialogTrigger asChild>
                    <Button variant="outline" onClick={openAddConfigDialog}>
                        <PlusCircle className="mr-2 h-4 w-4"/> Add New Model Configuration
                    </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[525px]">
                    <DialogHeader>
                        <DialogTitle>{editingConfig ? "Edit Model Configuration" : "Add New Model Configuration"}</DialogTitle>
                        <DialogDescription>
                            {editingConfig ? "Update the details for this model preset." : "Create a new preset for an AI model with custom parameters."}
                        </DialogDescription>
                    </DialogHeader>
                    <Form {...modelConfigForm}>
                    <form onSubmit={modelConfigForm.handleSubmit(handleAddOrEditConfiguration)} className="space-y-4 py-4">
                        <FormField
                            control={modelConfigForm.control}
                            name="customName"
                            render={({ field }) => (
                                <FormItem>
                                    <Label htmlFor="customName">Custom Name</Label>
                                    <Input id="customName" placeholder="e.g., Gemini - Creative Writer" {...field} />
                                    <FormMessage>{modelConfigForm.formState.errors.customName?.message}</FormMessage>
                                </FormItem>
                            )}
                        />
                         <FormField
                            control={modelConfigForm.control}
                            name="connectionId"
                            render={({ field }) => (
                                <FormItem>
                                    <Label htmlFor="connectionId">Provider Connection</Label>
                                    <Select onValueChange={field.onChange} value={field.value} disabled={allAvailableConnectionsForSelect.length === 0}>
                                      <FormControl>
                                        <SelectTrigger>
                                          <SelectValue placeholder={allAvailableConnectionsForSelect.length === 0 ? "No connections available" : "Select a saved connection..."} />
                                        </SelectTrigger>
                                      </FormControl>
                                      <SelectContent>
                                        {allAvailableConnectionsForSelect.map(conn => (
                                          <SelectItem key={conn.id} value={conn.id}>
                                            <div className="flex items-center gap-2">
                                                {getProviderIcon(conn.providerKey)}
                                                <span>{conn.displayName}</span>
                                            </div>
                                          </SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>
                                    {allAvailableConnectionsForSelect.length === 0 && <p className="text-xs text-muted-foreground mt-1">Please add an AI connection first in the 'Manage AI Connections' section.</p>}
                                    <FormMessage>{modelConfigForm.formState.errors.connectionId?.message}</FormMessage>
                                </FormItem>
                            )}
                        />
                         <FormField
                            control={modelConfigForm.control}
                            name="baseModelId"
                            render={({ field }) => (
                                <FormItem>
                                    <Label htmlFor="baseModelId">Base Model ID</Label>
                                    <Input id="baseModelId" placeholder="e.g., gemini-1.5-flash-latest, gpt-4o, llama3:latest" {...field} />
                                    <FormMessage>{modelConfigForm.formState.errors.baseModelId?.message}</FormMessage>
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={modelConfigForm.control}
                            name="temperature"
                            render={({ field }) => (
                                <FormItem>
                                    <Label htmlFor="temperature">Temperature (0.0 - 2.0)</Label>
                                    <Input id="temperature" type="number" step="0.1" {...field} />
                                    <FormMessage>{modelConfigForm.formState.errors.temperature?.message}</FormMessage>
                                </FormItem>
                            )}
                        />
                         <FormField
                            control={modelConfigForm.control}
                            name="systemPrompt"
                            render={({ field }) => (
                                <FormItem>
                                    <Label htmlFor="systemPrompt">System Prompt (Optional)</Label>
                                    <Textarea id="systemPrompt" placeholder="e.g., You are a helpful assistant specializing in fantasy TTRPGs." {...field} className="min-h-[100px]" />
                                </FormItem>
                            )}
                        />
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => { setIsAddConfigDialogOpen(false); setEditingConfig(null); modelConfigForm.reset(); }}>Cancel</Button>
                            <Button type="submit">{editingConfig ? "Save Changes" : "Save Configuration"}</Button>
                        </DialogFooter>
                    </form>
                    </Form>
                </DialogContent>
            </Dialog>
            
            {modelConfigurations.length === 0 && (
                 <Alert className="mt-4">
                    <ListPlus className="h-4 w-4" />
                    <AlertTitle>No Model Configurations Yet</AlertTitle>
                    <AlertDescription>
                      Click "Add New Model Configuration" to create your first model preset.
                    </AlertDescription>
              </Alert>
            )}
            {modelConfigurations.length > 0 && (
                 <Accordion type="single" collapsible className="w-full mt-4 space-y-2">
                    {modelConfigurations.map((config) => {
                       const connection = allAvailableConnectionsForSelect.find(c => c.id === config.connectionId);
                       const providerKeyForIcon = connection?.providerKey;
                       const providerDisplayName = connection?.displayName || 'Unknown Connection';
                      
                      return (
                        <AccordionItem value={config.id} key={config.id} className="border rounded-md">
                           <AlertDialog open={configToDelete?.id === config.id} onOpenChange={(isOpen) => !isOpen && setConfigToDelete(null)}>
                            <AccordionTrigger className="p-4 hover:no-underline">
                            <div className="flex items-center gap-2 text-sm flex-grow">
                                {getProviderIcon(providerKeyForIcon)}
                                <span>{config.customName}</span>
                            </div>
                            <div className="flex gap-1 ml-auto">
                                <Button size="sm" variant="ghost" className="h-6 w-6 p-1" onClick={(e) => { e.stopPropagation(); openEditConfigDialog(config);}}><Edit className="h-3 w-3"/></Button>
                                <Button size="sm" variant="ghost" className="h-6 w-6 p-1" onClick={(e) => { e.stopPropagation(); handleCopyConfiguration(config);}} title="Copy Configuration JSON"><Copy className="h-3 w-3"/></Button>
                                <AlertDialogTrigger asChild>
                                  <Button size="sm" variant="ghost" className="h-6 w-6 p-1 text-destructive hover:text-destructive" onClick={(e) => { e.stopPropagation(); setConfigToDelete(config); }}>
                                    <Trash2 className="h-3 w-3"/>
                                  </Button>
                                </AlertDialogTrigger>
                            </div>
                            </AccordionTrigger>
                             <AlertDialogContent>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>Confirm Delete Configuration</AlertDialogTitle>
                                    <AlertDialogDescription>
                                    Are you sure you want to delete the model configuration "{config.customName}"? This action cannot be undone.
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel onClick={() => setConfigToDelete(null)}>Cancel</AlertDialogCancel>
                                    <AlertDialogAction onClick={handleDeleteConfiguration} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
                                </AlertDialogFooter>
                                </AlertDialogContent>
                            </AlertDialog>
                            <AccordionContent className="p-4 border-t bg-muted/30">
                            <div className="space-y-2 text-xs">
                                <p><strong>Provider Connection:</strong> {providerDisplayName}</p>
                                <p><strong>Base Model ID:</strong> {config.baseModelId}</p>
                                <p><strong>Temperature:</strong> {config.temperature}</p>
                                <p><strong>System Prompt:</strong> {config.systemPrompt || "Not set"}</p>
                            </div>
                            </AccordionContent>
                        </AccordionItem>
                      );
                    })}
                </Accordion>
            )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Generator AI Preferences &amp; Default Prompts</CardTitle>
          <CardDescription>
            Assign specific AI configurations to each generator tool or use a global default. You can also customize the base system instructions for each tool.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <Label htmlFor="globalDefaultAi" className="text-lg font-semibold">Global Default AI for Generators</Label>
            <Select 
              value={generatorPreferences.globalDefaultAiConfigId || "use-genkit-default"}
              onValueChange={(value) => setGeneratorPreferences(prev => ({...prev, globalDefaultAiConfigId: value === "use-genkit-default" ? undefined : value }))}
            >
              <SelectTrigger id="globalDefaultAi" className="w-full sm:w-[350px] mt-2">
                <SelectValue placeholder={modelConfigurations.length === 0 ? "No configurations available" : "Select a Global Default..."} />
              </SelectTrigger>
              <SelectContent>
                 <SelectItem value="use-genkit-default">None (Use Genkit default: Google AI)</SelectItem>
                {modelConfigurations.map(config => (
                    <SelectItem key={config.id} value={config.id}>
                         <div className="flex items-center gap-2">
                            {getProviderIcon(allAvailableConnectionsForSelect.find(c => c.id === config.connectionId)?.providerKey)}
                            <span>{config.customName}</span>
                         </div>
                    </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground mt-1">This AI will be used by any generator if a specific AI hasn't been assigned to it below. Create configurations above first.</p>
          </div>
          <Separator />
          <div>
            <h3 className="text-lg font-semibold mb-3">Individual Generator Settings</h3>
            <Accordion type="multiple" className="w-full space-y-3">
              {generatorTools.map((tool) => {
                const toolPref = generatorPreferences[tool.id as GeneratorId] as GeneratorSpecificPreferences | undefined;
                const currentAssignedId = toolPref?.assignedAiConfigId || 'use-global';
                const currentSystemPrompt = toolPref?.customSystemPrompt !== undefined 
                                             ? toolPref.customSystemPrompt 
                                             : tool.defaultPrompt;
                
                let globalDefaultDisplayName = "Genkit Default (Google AI)";
                if (generatorPreferences.globalDefaultAiConfigId && generatorPreferences.globalDefaultAiConfigId !== "use-genkit-default") {
                    const globalDefaultConfig = modelConfigurations.find(mc => mc.id === generatorPreferences.globalDefaultAiConfigId);
                    if (globalDefaultConfig) {
                        const conn = allAvailableConnectionsForSelect.find(c => c.id === globalDefaultConfig.connectionId);
                        globalDefaultDisplayName = `${globalDefaultConfig.customName}${conn ? ` (${conn.displayName})` : ''}`;
                    }
                }
                
                return (
                <AccordionItem value={tool.id} key={tool.id} className="border rounded-md overflow-hidden">
                  <AccordionTrigger className="p-4 hover:no-underline bg-card hover:bg-muted/50">
                    <div className="flex items-center gap-2">
                      <tool.icon className="h-5 w-5 text-primary" />
                      <span>{tool.name}</span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="p-4 border-t bg-muted/20 space-y-4">
                    <div>
                      <Label htmlFor={`${tool.id}-assignedAi`}>Assigned AI</Label>
                      <Select
                         value={currentAssignedId}
                         onValueChange={(value) => handleGeneratorPreferenceChange(tool.id as GeneratorId, 'assignedAiConfigId', value)}
                      >
                        <SelectTrigger id={`${tool.id}-assignedAi`} className="w-full mt-1">
                           <SelectValue placeholder={ "Select an AI..."} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="use-global">
                            Use Global Default ({globalDefaultDisplayName})
                          </SelectItem>
                          {modelConfigurations.map(config => (
                            <SelectItem key={config.id} value={config.id}>
                                <div className="flex items-center gap-2">
                                    {getProviderIcon(allAvailableConnectionsForSelect.find(c => c.id === config.connectionId)?.providerKey)}
                                    <span>{config.customName}</span>
                                </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                       <p className="text-xs text-muted-foreground mt-1">If "Use Global Default" is selected and no global default is set, this will use the application's hardcoded Genkit default (Google AI).</p>
                    </div>
                    <div>
                      <Label htmlFor={`${tool.id}-systemPrompt`}>Default System Instructions (Editable)</Label>
                      <Textarea
                        id={`${tool.id}-systemPrompt`}
                        value={currentSystemPrompt}
                        onChange={(e) => handleGeneratorPreferenceChange(tool.id as GeneratorId, 'customSystemPrompt', e.target.value)}
                        className="mt-1 min-h-[120px] bg-background"
                      />
                       <p className="text-xs text-muted-foreground mt-1">This base instruction set is sent to the AI for this specific generator's tasks.</p>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => saveGeneratorSystemPrompt(tool.id as GeneratorId)}>Save Instructions</Button>
                      <Button size="sm" variant="ghost" onClick={() => resetGeneratorSystemPrompt(tool.id as GeneratorId)}>Reset to App Default</Button>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              );
            })}
            </Accordion>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Default AI for New Brainstorming Chats</CardTitle>
          <CardDescription>Select the default AI configuration for starting new general purpose AI chats (e.g., in Quest Brainstorming).</CardDescription>
        </CardHeader>
        <CardContent>
            <Select 
                value={ ((generatorPreferences['QuestBrainstormChat'] as GeneratorSpecificPreferences)?.assignedAiConfigId) || 'use-global'}
                onValueChange={(value) => handleGeneratorPreferenceChange('QuestBrainstormChat' as GeneratorId, 'assignedAiConfigId', value)}
            > 
              <SelectTrigger className="w-full sm:w-[300px]">
                <SelectValue placeholder={"Select a default model configuration..."} />
              </SelectTrigger>
              <SelectContent>
                 <SelectItem value="use-global">
                    Use Global Default ({
                        generatorPreferences.globalDefaultAiConfigId && generatorPreferences.globalDefaultAiConfigId !== 'use-genkit-default' && modelConfigurations.find(mc => mc.id === generatorPreferences.globalDefaultAiConfigId)
                        ? modelConfigurations.find(mc => mc.id === generatorPreferences.globalDefaultAiConfigId)?.customName
                        : "Genkit Default (Google AI)"
                    })
                 </SelectItem>
                 {modelConfigurations.map(config => (
                    <SelectItem key={config.id} value={config.id}>
                        <div className="flex items-center gap-2">
                            {getProviderIcon(allAvailableConnectionsForSelect.find(c => c.id === config.connectionId)?.providerKey)}
                            <span>{config.customName}</span>
                        </div>
                    </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground mt-1">This selection will apply to new general chats. (Actual usage in chat tools pending implementation).</p>
        </CardContent>
      </Card>
      
      <Card>
          <CardHeader>
            <CardTitle className="text-xl">Manage Inspiration Snippets (Knowledge Base)</CardTitle>
            <CardDescription>
              Add and manage text snippets from your favorite resources (like PDFs or articles) to provide the AI with custom knowledge.
            </CardDescription>
          </CardHeader>
          <CardContent>
             <Link href="/ai-settings/inspiration-snippets" passHref legacyBehavior>
              <Button variant="outline" className="w-full sm:w-auto group">
                Go to Snippet Manager <ListChecks className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <p className="text-xs text-muted-foreground mt-2">
              These snippets can be associated with specific generators to guide their output.
            </p>
          </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Global AI Provider Settings (Advanced)</CardTitle>
          <CardDescription>Low-level settings that might apply across multiple models for specific providers, if supported.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            <div>
                <Label htmlFor="maxContextLength">Max Output Tokens (App-wide override)</Label>
                <Input 
                  id="maxContextLength" 
                  type="number" 
                  placeholder="e.g., 8192 (Leave blank for model default)" 
                  className="mt-1" 
                  value={globalMaxOutputTokens}
                  onChange={(e) => setGlobalMaxOutputTokens(e.target.value)}
                />
                <p className="text-xs text-muted-foreground mt-1">Only applies if the provider allows overriding their model's default. May affect cost. Setting is saved automatically.</p>
            </div>
             <Button onClick={handleSaveGlobalProviderSettings}> 
                <Save className="mr-2 h-4 w-4"/> Confirm Saved Settings
            </Button>
        </CardContent>
      </Card>
    </div>
  );
}
    
    



    

    



    



