
import { config } from 'dotenv';
config();

import '@/ai/schemas/chat-types.ts';
import '@/ai/schemas/encounter-generator-types.ts';
import '@/ai/schemas/clue-generator-types.ts'; 
import '@/ai/schemas/full-adventure-types.ts';
import '@/ai/schemas/treasure-generator-types.ts';
import '@/ai/schemas/title-generator-types.ts';
import '@/ai/schemas/monster-generator-types.ts';
import '@/ai/schemas/monster-field-suggestion-types.ts';
import '@/ai/schemas/encounter-suggester-types.ts';
import '@/ai/schemas/encounter-arc-planner-types.ts';
import '@/ai/schemas/story-weave-types.ts';
import '@/ai/schemas/sirr-phase-generator-types.ts';
import '@/ai/schemas/clue-web-assistant-types.ts';

import '@/ai/flows/rewrite-boxed-text.ts';
import '@/ai/flows/generate-quest.ts';
import '@/ai/flows/generate-npc.ts';
import '@/ai/flows/collaborate-quest-idea.ts';
import '@/ai/flows/generate-dynamic-scenario.ts';
import '@/ai/flows/generate-additional-elements.ts';
import '@/ai/flows/generate-clue-details.ts';
import '@/ai/flows/generate-full-adventure.ts';
import '@/ai/flows/generate-treasure.ts';
import '@/ai/flows/generate-title-flow.ts';
import '@/ai/flows/generate-monster-concept.ts';
import '@/ai/flows/generate-monster-field-suggestion.ts';
import '@/ai/flows/suggest-encounter-monsters.ts';
import '@/ai/flows/plan-encounter-arc.ts';
import '@/ai/flows/plan-creative-encounter-arc.ts';
import '@/ai/flows/weave-story-flow.ts'; 
import '@/ai/flows/generate-sirr-situation-options.ts';
import '@/ai/flows/generate-sirr-impose-penalty-options.ts';
import '@/ai/flows/generate-sirr-raise-stakes-options.ts';
import '@/ai/flows/generate-sirr-resolve-conflict-options.ts';
import '@/ai/flows/generate-sirr-shift-categories.ts';
import '@/ai/flows/generate-sirr-shift-scenarios.ts';
import '@/ai/flows/generate-sirr-impose-penalty-categories.ts';
import '@/ai/flows/generate-sirr-impose-penalty-scenarios.ts';
import '@/ai/flows/generate-sirr-raise-stakes-categories.ts';
import '@/ai/flows/generate-sirr-raise-stakes-scenarios.ts';
import '@/ai/flows/generate-sirr-resolve-conflict-categories.ts';
import '@/ai/flows/generate-sirr-resolve-conflict-scenarios.ts';
import '@/ai/flows/assist-clue-web-design.ts';

