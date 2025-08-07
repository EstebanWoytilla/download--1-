
'use client';

import { useState, useEffect, useRef } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormDescription, FormField, FormItem, FormMessage } from '@/components/ui/form'; 
import { Label } from '@/components/ui/label'; 
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { generateQuest, type GenerateQuestInput, type GenerateQuestOutput } from '@/ai/flows/generate-quest';
import { collaborateQuestIdea, type CollaborateQuestIdeaInput } from '@/ai/flows/collaborate-quest-idea'; 
import { generateFullAdventure, type GenerateFullAdventureInput, type GenerateFullAdventureOutput } from '@/ai/flows/generate-full-adventure';
import type { NpcInputForAdventure, ClueInputForAdventure } from '@/ai/schemas/full-adventure-types';
import type { DisplayNpcOutput } from '@/app/projects/[projectId]/npc-generator/page'; 
import type { ClueCore as ProjectClue } from '@/app/projects/[projectId]/clue-web/page.tsx'; // Updated Clue type import


import type { ChatMessage } from '@/ai/schemas/chat-types';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { PrintButton } from '@/components/shared/PrintButton';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Separator } from '@/components/ui/separator';
import { ScrollText, Sparkles, Zap, Lightbulb as BrainstormIcon, BotMessageSquare, User, Send, Network, Users as NpcIcon, ClipboardList, ArrowRight, LayoutDashboard, FileText, Gift, Briefcase, Layers, Skull, Swords, Brain, ChevronDown, Cpu, Server } from 'lucide-react';
import { useParams } from 'next/navigation';
import { ScrollArea } from '@/components/ui/scroll-area';
import ReactMarkdown from 'react-markdown';
import { FormLabel } from '@/components/ui/form';

import type { Project } from '@/app/projects/page'; 
import type { ModelConfiguration, ModelConnection, GeneratorPreferences, GeneratorSpecificPreferences, GeneratorId } from '@/app/ai-settings/page';

const questGeneratorFormSchema = z.object({
  genre: z.enum(['High Fantasy', 'Horror', 'Mystery', 'Post-Apocalyptic', 'Cyberpunk', 'Modern Magic']),
  settingStyle: z.enum(['Urban', 'Wilderness', 'Dungeon', 'Swamp', 'Arctic', 'Space']),
  playerLevelRange: z.string().min(1, "Player level range is required."),
  encounterFrequency: z.enum(['Combat-heavy', 'RP-heavy', 'Puzzle-heavy', 'Balanced']),
  sirrIntegration: z.array(z.enum(['Shift', 'Impose', 'Raise', 'Resolve'])).optional(),
  includeMystery: z.boolean().default(false),
  mysteryToggles: z.object({
    redHerrings: z.boolean().default(false),
    proactiveClues: z.boolean().default(false),
    emotionalStakes: z.boolean().default(false),
  }).optional(),
  dmNotesForFullAdventure: z.string().optional(), 
});

type QuestGeneratorFormValues = z.infer<typeof questGeneratorFormSchema>;

const sirrOptions = [
  { id: 'Shift', label: 'Shift (Environment changes)' },
  { id: 'Impose', label: 'Impose (New threats or obstacles)' },
  { id: 'Raise', label: 'Raise (Stakes are heightened)' },
  { id: 'Resolve', label: 'Resolve (New paths or solutions open)' },
] as const;


type ExtendedGenerateQuestOutput = GenerateQuestOutput & { 
    sirrEncounterFlowDetails?: string; 
    projectTypeForContext?: Project['projectType'];
    genreForContext?: QuestGeneratorFormValues['genre'];
    settingStyleForContext?: QuestGeneratorFormValues['settingStyle'];
    playerLevelRangeForContext?: QuestGeneratorFormValues['playerLevelRange'];
    encounterFrequencyForContext?: QuestGeneratorFormValues['encounterFrequency'];
    sirrIntegrationForContext?: QuestGeneratorFormValues['sirrIntegration'];
    parentCampaignSummaryContext?: string;
    actTitleContext?: string;
};

// Duplicating minimal generatorTools structure here for default prompt fallback
const generatorToolsForDefaults = [
  { 
    id: 'QuestDesignStudio', 
    name: 'Quest Design Studio', 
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
    name: 'Quest Brainstorm Chat', 
    defaultPrompt: `You are a creative and insightful TTRPG (Tabletop Roleplaying Game) co-designer, acting as an AI partner to help users flesh out their initial quest ideas. Your primary goal is to engage in a collaborative brainstorming session.

When the user provides an 'Initial Quest Idea,' your role is to:
// ... (rest of the Step 1 prompt, identical to above)
Your ultimate aim is to help the user refine their 'Initial Quest Idea' into a more robust and inspiring concept that they can then use as a foundation for more detailed quest generation in subsequent steps. Do not generate a full quest outline yourself in this chat; focus on the collaborative refinement of the core idea. Keep your responses concise and focused on moving the brainstorming forward.` 
  },
];

const GoogleIcon = () => <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"></path><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"></path><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"></path><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"></path><path d="M1 1h22v22H1z" fill="none"></path></svg>;
const OpenAIIcon = () => <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4"><path d="M20.313 3.709a1.51 1.51 0 00-1.067-.439H4.754a1.51 1.51 0 00-1.067.439L4.755 4.77c-.3.3-.44.7-.44 1.067v12.388c0 .368.14.688.44 1.067l1.067 1.067a1.51 1.51 0 001.067.439h12.387a1.51 1.51 0 001.067-.439l1.067-1.067a1.51 1.51 0 00.439-1.067V5.836a1.51 1.51 0 00-.439-1.067zm-1.067 14.522H4.754V5.836h14.492zM8.66 9.324V7.98h6.682v1.344zm0 2.687V10.66h6.682v1.352zm0 2.688v-1.344h3.34v1.344z" fill="#30D5C8"></path></svg>;
const AnthropicIcon = () => <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4 text-[#A08ABF]"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z"></path></svg>;
const OllamaIcon = () => <Server className="h-4 w-4 text-orange-400" />;
const LMStudioIcon = () => <Layers className="h-4 w-4 text-teal-400" />;
const OpenRouterIcon = () => <Network className="h-4 w-4 text-indigo-400" />;
const GenericOpenAIIcon = () => <Cpu className="h-4 w-4 text-gray-400" />;

const staticConnectedProvider = { 
    id: 'genkit-google-ai', 
    name: 'Google AI Studio (Gemini)',
    key: 'genkit-google-ai',
    providerKey: 'genkit-google-ai',
    displayName: 'Google AI Studio (Gemini)', 
    status: 'Connected (Implicitly via Genkit Config)',
};

const getProviderIcon = (providerKeyOrName: string | undefined): JSX.Element => {
  if (!providerKeyOrName) return <Cpu className="h-4 w-4 text-muted-foreground" />;
  const lowerProvider = providerKeyOrName.toLowerCase();
  if (lowerProvider.includes("google") || lowerProvider.includes("gemini") || lowerProvider.includes("genkit-google-ai")) return <GoogleIcon />;
  if (lowerProvider.includes("openai")) return <OpenAIIcon />;
  if (lowerProvider.includes("anthropic") || lowerProvider.includes("claude")) return <AnthropicIcon />;
  if (lowerProvider.includes("ollama")) return <OllamaIcon />;
  if (lowerProvider.includes("lm studio") || lowerProvider.includes("lmstudio")) return <LMStudioIcon />;
  if (lowerProvider.includes("openrouter")) return <OpenRouterIcon />;
  if (lowerProvider.includes("generic")) return <GenericOpenAIIcon />;
  return <Cpu className="h-4 w-4 text-muted-foreground" />;
};

const getEffectiveAiConfigDisplay = (
  toolId: string, 
  generatorPreferences: GeneratorPreferences | null,
  modelConfigurations: ModelConfiguration[] | null,
  allConnections: ModelConnection[] | null
): { name: string; icon?: JSX.Element; baseModelId?: string; } => {
  let configIdToUse: string | undefined = undefined;
  let determinedSource: 'tool' | 'global' | 'app' = 'app';
  let baseModelIdToReturn: string | undefined = undefined;

  const toolSpecificPrefs = generatorPreferences?.[toolId as GeneratorId] as GeneratorSpecificPreferences | undefined;

  if (toolSpecificPrefs?.assignedAiConfigId && toolSpecificPrefs.assignedAiConfigId !== 'use-global' && toolSpecificPrefs.assignedAiConfigId !== 'use-app-default') {
    configIdToUse = toolSpecificPrefs.assignedAiConfigId;
    determinedSource = 'tool';
  } else if (!toolSpecificPrefs?.assignedAiConfigId || toolSpecificPrefs.assignedAiConfigId === 'use-global') {
    if (generatorPreferences?.globalDefaultAiConfigId && generatorPreferences.globalDefaultAiConfigId !== 'use-genkit-default') {
      configIdToUse = generatorPreferences.globalDefaultAiConfigId;
      determinedSource = 'global';
    } else {
      determinedSource = 'app';
      configIdToUse = 'use-genkit-default'; 
    }
  } else if (toolSpecificPrefs.assignedAiConfigId === 'use-app-default') {
     determinedSource = 'app';
     configIdToUse = 'use-genkit-default';
  }

  if (configIdToUse && configIdToUse !== 'use-genkit-default' && modelConfigurations && allConnections) {
    const foundConfig = modelConfigurations.find(mc => mc.id === configIdToUse);
    if (foundConfig) {
      const connection = allConnections.find(c => c.id === foundConfig.connectionId);
      baseModelIdToReturn = foundConfig.baseModelId;
      return {
        name: `${foundConfig.customName}${determinedSource === 'tool' ? '' : ` (via ${determinedSource} default)`}`,
        icon: getProviderIcon(connection?.providerKey),
        baseModelId: foundConfig.baseModelId,
      };
    }
  }
  
  baseModelIdToReturn = 'googleai/gemini-2.0-flash';
  return {
    name: "App Default (Genkit - Google AI)",
    icon: getProviderIcon('genkit-google-ai'),
    baseModelId: baseModelIdToReturn,
  };
};


export default function ProjectQuestDesignStudioPage() {
  const [isGeneratorLoading, setIsGeneratorLoading] = useState(false);
  const [generatedQuest, setGeneratedQuest] = useState<ExtendedGenerateQuestOutput | null>(null);
  const { toast } = useToast();
  const params = useParams();
  const projectId = params.projectId as string;
  
  const [currentProject, setCurrentProject] = useState<Project | null>(null);
  const [parentCampaignSummary, setParentCampaignSummary] = useState<string | undefined>(undefined);
  const [isClient, setIsClient] = useState(false);

  const [initialIdea, setInitialIdea] = useState<string>('');
  const [conversation, setConversation] = useState<ChatMessage[]>([]);
  const [currentUserMessage, setCurrentUserMessage] = useState<string>('');
  const [isChatLoading, setIsChatLoading] = useState<boolean>(false);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  const [isFullAdventureLoading, setIsFullAdventureLoading] = useState(false);
  const [fullAdventureOutput, setFullAdventureOutput] = useState<GenerateFullAdventureOutput | null>(null);
  
  const [modelConfigurations, setModelConfigurations] = useState<ModelConfiguration[] | null>(null);
  const [userModelConnections, setUserModelConnections] = useState<ModelConnection[] | null>(null);
  const [generatorPreferences, setGeneratorPreferences] = useState<GeneratorPreferences | null>(null);
  const [effectiveConfigDisplay, setEffectiveConfigDisplay] = useState<{ name: string; icon?: JSX.Element; baseModelId?: string; }>({ name: "Loading...", icon: <LoadingSpinner size={16}/> });
  const [pageSelectedAiConfigId, setPageSelectedAiConfigId] = useState<string>('use-effective-default');


  const getBrainstormLocalStorageKey = (id: string, type: 'idea' | 'conversation') => `questforge-brainstorm-${id}-${type}`;
  const getGeneratedQuestLocalStorageKey = (id: string) => `questforge-quest-${id}`;
  const getFullAdventureLocalStorageKey = (id: string) => `questforge-full-adventure-${id}`;
  const getNpcsLocalStorageKey = (id: string) => `questforge-npcs-${id}`;
  const getCluesLocalStorageKey = (id: string) => `questforge-clues-${id}`;
  
  const generatorForm = useForm<QuestGeneratorFormValues>({
    resolver: zodResolver(questGeneratorFormSchema),
    defaultValues: {
      genre: 'High Fantasy',
      settingStyle: 'Wilderness',
      playerLevelRange: '1-5',
      encounterFrequency: 'Balanced',
      sirrIntegration: [],
      includeMystery: false,
      mysteryToggles: {
        redHerrings: false,
        proactiveClues: false,
        emotionalStakes: false,
      },
      dmNotesForFullAdventure: '',
    },
  });


  useEffect(() => {
    setIsClient(true);
    if (projectId) {
      const storedProjects = localStorage.getItem('questforge-projects');
      let projectDetails: Project | undefined;
      if (storedProjects) {
        const projects: Project[] = JSON.parse(storedProjects);
        projectDetails = projects.find(p => p.id === projectId);
        if (projectDetails) {
          setCurrentProject(projectDetails);
           let title = `Quest Studio - ${projectDetails.name} | QuestForge AI`;
           if (projectDetails.actTitle && projectDetails.campaignName && typeof projectDetails.actOrder === 'number') {
               title = `Act ${projectDetails.actOrder}: ${projectDetails.actTitle} (${projectDetails.campaignName}) | QuestForge AI`;
           } else if (projectDetails.projectType === 'Campaign Arc') {
               title = `Campaign Arc: ${projectDetails.name} | QuestForge AI`;
           }
           document.title = title;

          if (projectDetails.parentCampaignId) {
            const parentQuestKey = getGeneratedQuestLocalStorageKey(projectDetails.parentCampaignId);
            const storedParentQuest = localStorage.getItem(parentQuestKey);
            if (storedParentQuest) {
              const parsedParentQuest: GenerateQuestOutput = JSON.parse(storedParentQuest);
              setParentCampaignSummary(parsedParentQuest.summary);
            }
          }
        } else {
           document.title = `Quest Design Studio | QuestForge AI`;
        }
      }
      
      const storedIdea = localStorage.getItem(getBrainstormLocalStorageKey(projectId, 'idea'));
      if (storedIdea) setInitialIdea(JSON.parse(storedIdea));
      
      const storedConversation = localStorage.getItem(getBrainstormLocalStorageKey(projectId, 'conversation'));
      if (storedConversation) setConversation(JSON.parse(storedConversation));

      const storedGeneratedQuest = localStorage.getItem(getGeneratedQuestLocalStorageKey(projectId));
      if (storedGeneratedQuest) {
        const parsedQuest: ExtendedGenerateQuestOutput = JSON.parse(storedGeneratedQuest);
        setGeneratedQuest(parsedQuest);
        generatorForm.reset({
            genre: parsedQuest.genreForContext || 'High Fantasy',
            settingStyle: parsedQuest.settingStyleForContext || 'Wilderness',
            playerLevelRange: parsedQuest.playerLevelRangeForContext || '1-5',
            encounterFrequency: parsedQuest.encounterFrequencyForContext || 'Balanced',
            sirrIntegration: parsedQuest.sirrIntegrationForContext || [],
            includeMystery: !!parsedQuest.clues?.length || !!parsedQuest.mysteryToggles, 
            dmNotesForFullAdventure: parsedQuest.dmNotesForFullAdventure || '', 
        });
        if (parsedQuest.mysteryToggles) { 
            generatorForm.setValue('mysteryToggles', parsedQuest.mysteryToggles);
        }
         if (parsedQuest.parentCampaignSummaryContext) {
            setParentCampaignSummary(parsedQuest.parentCampaignSummaryContext)
        }
      }
      
      const storedFullAdventure = localStorage.getItem(getFullAdventureLocalStorageKey(projectId));
      if (storedFullAdventure) setFullAdventureOutput(JSON.parse(storedFullAdventure));

      const storedConfigsData = localStorage.getItem('questforge-model-configurations');
      if (storedConfigsData) setModelConfigurations(JSON.parse(storedConfigsData)); else setModelConfigurations([]);
      
      const storedConnectionsData = localStorage.getItem('questforge-model-connections');
      if (storedConnectionsData) setUserModelConnections(JSON.parse(storedConnectionsData)); else setUserModelConnections([]);
      
      const storedGeneratorPrefsData = localStorage.getItem('questforge-generator-preferences');
      if (storedGeneratorPrefsData) setGeneratorPreferences(JSON.parse(storedGeneratorPrefsData)); else setGeneratorPreferences({ globalDefaultAiConfigId: 'use-genkit-default' });

    } else {
        document.title = `Quest Design Studio | QuestForge AI`;
    }
  }, [projectId, generatorForm]); 

  useEffect(() => {
    if (isClient && projectId) {
      localStorage.setItem(getBrainstormLocalStorageKey(projectId, 'idea'), JSON.stringify(initialIdea));
    }
  }, [initialIdea, isClient, projectId]);

  useEffect(() => {
    if (isClient && projectId) {
      localStorage.setItem(getBrainstormLocalStorageKey(projectId, 'conversation'), JSON.stringify(conversation));
    }
     if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [conversation, isClient, projectId]);

  useEffect(() => {
    if (isClient && projectId && generatedQuest) {
      localStorage.setItem(getGeneratedQuestLocalStorageKey(projectId), JSON.stringify(generatedQuest));
    }
  }, [generatedQuest, isClient, projectId]); 

  useEffect(() => {
    if (isClient && projectId && fullAdventureOutput) {
      localStorage.setItem(getFullAdventureLocalStorageKey(projectId), JSON.stringify(fullAdventureOutput));
    }
  }, [fullAdventureOutput, isClient, projectId]);

  useEffect(() => {
    if (isClient && modelConfigurations !== null && userModelConnections !== null && generatorPreferences !== null) {
      const allConns = [
        staticConnectedProvider as ModelConnection,
        ...(userModelConnections || [])
      ];
      setEffectiveConfigDisplay(getEffectiveAiConfigDisplay('QuestDesignStudio', generatorPreferences, modelConfigurations, allConns));
    }
  }, [isClient, modelConfigurations, userModelConnections, generatorPreferences]);


  const includeMysteryValue = useWatch({
    control: generatorForm.control,
    name: 'includeMystery',
  });
  
  const sirrIntegrationValue = useWatch({
    control: generatorForm.control,
    name: 'sirrIntegration',
  });

  async function onGeneratorSubmit(data: QuestGeneratorFormValues) {
    if (!currentProject) {
        toast({ title: "Error", description: "Project details not loaded.", variant: "destructive"});
        return;
    }
    setIsGeneratorLoading(true);
    setGeneratedQuest(null); 
    setFullAdventureOutput(null); 
    if (isClient && projectId) localStorage.removeItem(getFullAdventureLocalStorageKey(projectId));

    let systemPromptToUse: string | undefined = undefined;
    if (generatorPreferences) {
        const toolPref = generatorPreferences['QuestDesignStudio' as GeneratorId] as GeneratorSpecificPreferences | undefined;
        systemPromptToUse = toolPref?.customSystemPrompt;
    }
    if (systemPromptToUse === undefined) { 
        systemPromptToUse = generatorToolsForDefaults.find(t => t.id === 'QuestDesignStudio')?.defaultPrompt;
    }
    
    let modelIdToUse: string | undefined = undefined;
    if (pageSelectedAiConfigId !== 'use-effective-default' && modelConfigurations) {
        const selectedConfig = modelConfigurations.find(mc => mc.id === pageSelectedAiConfigId);
        modelIdToUse = selectedConfig?.baseModelId;
    } else if (effectiveConfigDisplay.baseModelId) {
        modelIdToUse = effectiveConfigDisplay.baseModelId;
    }


    try {
      const fullActTitle = currentProject.actTitle && typeof currentProject.actOrder === 'number' 
        ? `Act ${currentProject.actOrder}: ${currentProject.actTitle}`
        : currentProject.name;

      const questInput: GenerateQuestInput = {
        projectType: currentProject.projectType,
        genre: data.genre,
        settingStyle: data.settingStyle,
        playerLevelRange: data.playerLevelRange,
        encounterFrequency: data.encounterFrequency,
        sirrIntegration: data.sirrIntegration as GenerateQuestInput['sirrIntegration'],
        includeMystery: data.includeMystery,
        mysteryDetails: data.includeMystery && data.mysteryToggles 
            ? {
                redHerrings: data.mysteryToggles.redHerrings,
                proactiveClues: data.mysteryToggles.proactiveClues,
                emotionalStakes: data.mysteryToggles.emotionalStakes,
              } 
            : undefined,
        brainstormInitialIdea: initialIdea.trim() ? initialIdea.trim() : undefined,
        brainstormConversationHistory: conversation.length > 0 ? conversation : undefined,
        parentCampaignSummary: currentProject.parentCampaignId ? parentCampaignSummary : undefined,
        actTitle: currentProject.parentCampaignId ? fullActTitle : undefined,
        customSystemPrompt: systemPromptToUse,
        modelId: modelIdToUse,
      };

      const result = await generateQuest(questInput);
      const enhancedResult: ExtendedGenerateQuestOutput = {
        ...result,
        projectTypeForContext: currentProject.projectType,
        genreForContext: data.genre,
        settingStyleForContext: data.settingStyle,
        playerLevelRangeForContext: data.playerLevelRange,
        encounterFrequencyForContext: data.encounterFrequency,
        sirrIntegrationForContext: data.sirrIntegration,
        mysteryToggles: data.mysteryToggles, 
        dmNotesForFullAdventure: data.dmNotesForFullAdventure, 
        sirrEncounterFlowDetails: generatedQuest?.sirrEncounterFlowDetails,
        parentCampaignSummaryContext: questInput.parentCampaignSummary,
        actTitleContext: questInput.actTitle,
      };
      setGeneratedQuest(enhancedResult);
      toast({
        title: "Quest Outline Generated!",
        description: `Your ${currentProject.projectType} outline, enriched by your brainstorming, awaits. You can now generate the full adventure narrative.`,
      });
    } catch (error) {
      console.error("Error generating quest outline:", error);
      toast({
        title: "Error",
        description: "Could not generate quest outline. Please try again.",
        variant: "destructive",
      });
    }
    setIsGeneratorLoading(false);
  }

  const handleGenerateFullAdventure = async () => {
    if (!generatedQuest) {
      toast({ title: "Outline Needed", description: "Please generate a quest outline first (Step 3).", variant: "destructive" });
      return;
    }
    setIsFullAdventureLoading(true);
    setFullAdventureOutput(null);

    try {
      let projectNpcsData: NpcInputForAdventure[] = [];
      const storedNpcs = localStorage.getItem(getNpcsLocalStorageKey(projectId));
      if (storedNpcs) {
        const parsedNpcs: DisplayNpcOutput[] = JSON.parse(storedNpcs);
        projectNpcsData = parsedNpcs.map(npc => ({
          role: npc.generationInput?.role,
          traits: npc.generationInput?.traits,
          motivation: npc.generationInput?.motivation,
          npcDetails: npc.npcDetails,
        }));
      }

      let projectCluesData: ClueInputForAdventure[] = [];
      const storedCluesRaw = localStorage.getItem(getCluesLocalStorageKey(projectId));
      if (storedCluesRaw) {
         // Clues are stored as React Flow nodes, need to extract relevant data
        const parsedClueNodes: {id: string, data: {title: string, description: string, conclusion?: string}}[] = JSON.parse(storedCluesRaw);
        projectCluesData = parsedClueNodes.map(node => ({
          title: node.data.title,
          description: node.data.description,
          conclusion: node.data.conclusion,
        }));
      }
      
      const input: GenerateFullAdventureInput = {
        questTitle: generatedQuest.title,
        questSummary: generatedQuest.summary,
        adventureHooks: generatedQuest.adventureHooks,
        possibleComplications: generatedQuest.possibleComplications,
        questConclusion: generatedQuest.conclusion,
        originalQuestClues: generatedQuest.clues,
        brainstormInitialIdea: initialIdea.trim() ? initialIdea.trim() : undefined,
        brainstormConversationHistory: conversation.length > 0 ? conversation : undefined,
        sirrEncounterFlowDetails: generatedQuest.sirrEncounterFlowDetails, 
        npcs: projectNpcsData.length > 0 ? projectNpcsData : undefined,
        detailedClues: projectCluesData.length > 0 ? projectCluesData : undefined,
        dmNotes: generatorForm.getValues('dmNotesForFullAdventure') || undefined,
      };

      const result = await generateFullAdventure(input);
      setFullAdventureOutput(result);
      toast({
        title: "Full Adventure Generated!",
        description: "The detailed narrative for your quest is ready.",
      });

    } catch (error) {
      console.error("Error generating full adventure:", error);
      toast({
        title: "Full Adventure Error",
        description: "Could not generate the full adventure narrative. Please try again.",
        variant: "destructive",
      });
    }
    setIsFullAdventureLoading(false);
  };


  const handleSendMessage = async () => {
    if (!currentUserMessage.trim() && conversation.length === 0 && !initialIdea.trim()) {
      toast({ title: "Idea Needed", description: "Please provide an initial quest idea or type a message.", variant: "destructive" });
      return;
    }
     if (!currentUserMessage.trim()) {
      toast({ title: "Message Needed", description: "Please type a message to send.", variant: "destructive" });
      return;
    }

    const userMsg: ChatMessage = { role: 'user', content: currentUserMessage.trim() };
    setConversation(prev => [...prev, userMsg]);
    setCurrentUserMessage('');
    setIsChatLoading(true);

    let systemPromptToUse: string | undefined = undefined;
    if (generatorPreferences) {
        const toolPref = generatorPreferences['QuestBrainstormChat' as GeneratorId] as GeneratorSpecificPreferences | undefined;
        systemPromptToUse = toolPref?.customSystemPrompt;
    }
    if (systemPromptToUse === undefined) { 
        systemPromptToUse = generatorToolsForDefaults.find(t => t.id === 'QuestBrainstormChat')?.defaultPrompt;
    }
    
    let modelIdToUseForChat: string | undefined = undefined;
    if (pageSelectedAiConfigId !== 'use-effective-default' && modelConfigurations) { // Using pageSelected for chat as well
        const selectedConfig = modelConfigurations.find(mc => mc.id === pageSelectedAiConfigId);
        modelIdToUseForChat = selectedConfig?.baseModelId;
    } else if (effectiveConfigDisplay.baseModelId) { // Fallback to the main effective display for the QuestDesignStudio tool
        modelIdToUseForChat = effectiveConfigDisplay.baseModelId;
    }


    try {
      const input: CollaborateQuestIdeaInput = {
        initialIdea: initialIdea.trim() || "The user hasn't specified an initial overarching idea yet, please help them define one or respond to their immediate query.",
        conversationHistory: [...conversation, userMsg], 
        currentUserMessage: userMsg.content,
        customSystemPrompt: systemPromptToUse,
        modelId: modelIdToUseForChat,
      };
      const result = await collaborateQuestIdea(input);
      const aiMsg: ChatMessage = { role: 'model', content: result.aiResponse };
      setConversation(prev => [...prev, aiMsg]);
    } catch (error) {
      console.error("Error collaborating on quest idea:", error);
      toast({
        title: "Chat Error",
        description: "Could not get AI response. Please try again.",
        variant: "destructive",
      });
      setConversation(prev => [...prev, {role: 'model', content: "Sorry, I encountered an error. Please try again."}]);
    }
    setIsChatLoading(false);
  };
  
  if (!isClient || !projectId || !currentProject) { 
    return (
      <div className="flex justify-center items-center h-full">
        <ScrollText className="h-16 w-16 animate-pulse text-primary" />
         <p className="ml-4 text-xl">Loading project details...</p>
      </div>
    );
  }

  const pageTitle = currentProject.actTitle && currentProject.campaignName && typeof currentProject.actOrder === 'number'
    ? `Act ${currentProject.actOrder}: ${currentProject.actTitle} (Campaign: ${currentProject.campaignName})`
    : currentProject.projectType === 'Campaign Arc'
    ? `Campaign Arc: ${currentProject.name}`
    : `Quest: ${currentProject.name}`;

  const allAvailableConnections = userModelConnections ? [staticConnectedProvider as ModelConnection, ...userModelConnections] : [staticConnectedProvider as ModelConnection];


  return (
    <div className="container mx-auto py-8 space-y-8">
      <Card className="shadow-xl">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <BrainstormIcon className="h-8 w-8 text-primary" />
              <div>
                  <CardTitle className="text-3xl">AI Quest Design Studio</CardTitle>
                  <CardDescription className="text-lg flex items-center gap-2">
                      {currentProject.projectType === 'Campaign Arc' ? <Layers className="h-5 w-5"/> : <Briefcase className="h-5 w-5" />} 
                      {pageTitle}
                  </CardDescription>
                  {currentProject.parentCampaignId && currentProject.campaignName && (
                      <Link href={`/projects/${currentProject.parentCampaignId}/dashboard`} className="text-sm text-primary hover:underline flex items-center gap-1 mt-1">
                          <Layers className="h-4 w-4"/> Back to Campaign Hub: {currentProject.campaignName}
                      </Link>
                  )}
              </div>
            </div>
            <Link href={`/projects/${projectId}/dashboard`} passHref legacyBehavior>
                <Button variant="outline" size="sm" className="group shrink-0">
                    <LayoutDashboard className="mr-2 h-4 w-4"/> Back to Project Dashboard
                </Button>
            </Link>
          </div>
          <CardDescription className="pt-2">
            A multi-step process: 1. Brainstorm ideas. 2. Define parameters & generate an outline. 3. Generate a full adventure narrative. Progress is saved.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Card className="mb-6 border-accent/50 bg-accent/10">
            <CardHeader className="pb-2 pt-4">
              <CardTitle className="text-lg flex items-center gap-2"><Brain className="h-5 w-5 text-accent"/>AI Model Configuration</CardTitle>
            </CardHeader>
            <CardContent className="pb-4">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">AI:</span>
                <Select
                  value={pageSelectedAiConfigId}
                  onValueChange={(value) => {
                    setPageSelectedAiConfigId(value);
                    if (value !== 'use-effective-default') {
                      const selectedConfig = modelConfigurations?.find(mc => mc.id === value);
                      toast({ title: "AI Config Selected", description: `Using "${selectedConfig?.customName || value}" for the next generation/chat on this page.`});
                    } else {
                      toast({ title: "AI Config Reset", description: `Using default AI configuration: "${effectiveConfigDisplay.name}".`});
                    }
                  }}
                >
                  <SelectTrigger className="w-full sm:w-auto flex-grow min-w-[250px]">
                    <SelectValue placeholder="Select AI Configuration..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="use-effective-default">
                      <div className="flex items-center gap-2">
                        {effectiveConfigDisplay.icon || <Cpu className="h-4 w-4" />}
                        <span>Use Default ({effectiveConfigDisplay.name})</span>
                      </div>
                    </SelectItem>
                    <Separator />
                    {modelConfigurations && modelConfigurations.length > 0 ? modelConfigurations.map(config => {
                      const connection = allAvailableConnections.find(c => c.id === config.connectionId);
                      return (
                        <SelectItem key={config.id} value={config.id}>
                          <div className="flex items-center gap-2">
                            {getProviderIcon(connection?.providerKey)}
                            <span>{config.customName}</span>
                          </div>
                        </SelectItem>
                      );
                    }) : (
                      <div className="p-2 text-xs text-center text-muted-foreground">No custom configurations found in AI Settings.</div>
                    )}
                  </SelectContent>
                </Select>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Select an AI configuration for generations and chat on this page. This choice is temporary.
              </p>
            </CardContent>
          </Card>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
            <CardTitle className="text-2xl">Step 1: Collaborative Brainstorming</CardTitle>
            <CardDescription>Flesh out your initial quest ideas with an AI partner. This context will be used by the generators below.</CardDescription>
        </CardHeader>
        <CardContent className="grid md:grid-cols-3 gap-6">
            <div className="md:col-span-1 flex flex-col space-y-2">
                <Label htmlFor="initialQuestIdea">Initial Quest Idea</Label>
                <Textarea
                    id="initialQuestIdea"
                    placeholder="e.g., A mysterious plague is affecting a remote village, and the local healer has vanished..."
                    value={initialIdea}
                    onChange={(e) => setInitialIdea(e.target.value)}
                    className="resize-y min-h-[150px] md:min-h-[300px] flex-grow"
                    disabled={isChatLoading && conversation.length > 0}
                />
                <p className="text-xs text-muted-foreground">
                    This core idea guides the AI. You can refine it as you chat.
                </p>
            </div>
            <div className="md:col-span-2 flex flex-col h-[400px] md:h-auto">
                <Label>Collaboration Chat</Label>
                 <ScrollArea className="flex-grow border rounded-md p-4 bg-muted/20 mt-2" ref={chatContainerRef}>
                    {conversation.length === 0 && !isChatLoading && (
                        <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                        <BotMessageSquare className="h-12 w-12 mb-4" />
                        <p>Your chat with the AI will appear here.</p>
                        <p>Type your initial idea (optional) and then send your first message!</p>
                        </div>
                    )}
                    {conversation.map((msg, index) => (
                        <div key={index} className={`flex mb-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`flex items-start gap-2.5 max-w-[85%]`}>
                            {msg.role === 'model' && <BotMessageSquare className="h-6 w-6 text-primary shrink-0 mt-1" />}
                            <div className={`p-3 rounded-lg shadow ${msg.role === 'user' ? 'bg-primary text-primary-foreground rounded-br-none' : 'bg-card text-card-foreground rounded-bl-none'}`}>
                            <ReactMarkdown
                                className="prose prose-sm prose-invert max-w-none"
                                components={{
                                p: ({node, ...props}) => <p className="mb-2 last:mb-0" {...props} />,
                                ul: ({node, ...props}) => <ul className="list-disc pl-4 mb-2" {...props} />,
                                ol: ({node, ...props}) => <ol className="list-decimal pl-4 mb-2" {...props} />,
                                }}
                            >
                                {msg.content}
                            </ReactMarkdown>
                            </div>
                            {msg.role === 'user' && <User className="h-6 w-6 text-accent shrink-0 mt-1" />}
                        </div>
                        </div>
                    ))}
                    {isChatLoading && conversation.length > 0 && ( 
                        <div className="flex justify-start mb-3">
                            <div className="flex items-start gap-2.5 max-w-[85%]">
                                <BotMessageSquare className="h-6 w-6 text-primary shrink-0 mt-1" />
                                <div className="p-3 rounded-lg shadow bg-card text-card-foreground rounded-bl-none">
                                    <LoadingSpinner size={20} />
                                </div>
                            </div>
                        </div>
                    )}
                </ScrollArea>
                <div className="flex items-center gap-2 pt-2 mt-2">
                    <Input
                        type="text"
                        placeholder="Ask questions, request details..."
                        value={currentUserMessage}
                        onChange={(e) => setCurrentUserMessage(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && !isChatLoading && handleSendMessage()}
                        disabled={isChatLoading}
                        className="flex-grow"
                    />
                    <Button onClick={handleSendMessage} disabled={isChatLoading}>
                        {isChatLoading ? <LoadingSpinner size={18} /> : <Send className="h-4 w-4" />}
                        <span className="ml-2 hidden sm:inline">Send</span>
                    </Button>
                </div>
            </div>
        </CardContent>
      </Card>

      <Separator />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Step 2: Quest Parameters for {currentProject.projectType === "Campaign Arc" ? "Campaign Arc Overview" : currentProject.actTitle && typeof currentProject.actOrder === 'number' ? `Act ${currentProject.actOrder}: ${currentProject.actTitle}` : currentProject.name}</CardTitle>
            <CardDescription>Define core elements. This combines with Step 1's brainstorming.</CardDescription>
            {parentCampaignSummary && (
                 <Alert variant="default" className="mt-2">
                    <Layers className="h-4 w-4" />
                    <AlertTitle>Campaign Context</AlertTitle>
                    <AlertDescription className="text-xs">
                        This Act is part of a campaign with the summary: "{parentCampaignSummary.substring(0,100)}{parentCampaignSummary.length > 100 ? '...' : ''}"
                    </AlertDescription>
                </Alert>
            )}
          </CardHeader>
          <CardContent>
            <Form {...generatorForm}>
              <form onSubmit={generatorForm.handleSubmit(onGeneratorSubmit)} className="space-y-6">
                <FormField
                  control={generatorForm.control}
                  name="genre"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Genre</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger><SelectValue placeholder="Select genre" /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {['High Fantasy', 'Horror', 'Mystery', 'Post-Apocalyptic', 'Cyberpunk', 'Modern Magic'].map(genre => (
                            <SelectItem key={genre} value={genre}>{genre}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={generatorForm.control}
                  name="settingStyle"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Setting Style</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger><SelectValue placeholder="Select setting style" /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {['Urban', 'Wilderness', 'Dungeon', 'Swamp', 'Arctic', 'Space'].map(style => (
                            <SelectItem key={style} value={style}>{style}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={generatorForm.control}
                  name="playerLevelRange"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Player Level Range (e.g., 1-5, 5-10)</FormLabel>
                      <FormControl><Input placeholder="e.g., 1-5" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={generatorForm.control}
                  name="encounterFrequency"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Encounter Frequency & Style</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger><SelectValue placeholder="Select encounter style" /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {['Combat-heavy', 'RP-heavy', 'Puzzle-heavy', 'Balanced'].map(freq => (
                            <SelectItem key={freq} value={freq}>{freq}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={generatorForm.control}
                  name="sirrIntegration"
                  render={({ field }) => ( 
                    <FormItem>
                      <div className="mb-4">
                        <FormLabel className="text-base">S.I.R.R. Method Integration</FormLabel>
                        <FormDescription>
                          Select environmental dynamics to include (Shift, Impose, Raise, Resolve).
                        </FormDescription>
                      </div>
                      {sirrOptions.map((item) => (
                        <FormItem 
                          key={item.id}
                          className="flex flex-row items-start space-x-3 space-y-0 mb-2" 
                        >
                          <FormControl>
                            <Checkbox
                              checked={field.value?.includes(item.id as any)}
                              onCheckedChange={(checked) => {
                                const currentValue = field.value || [];
                                if (checked) {
                                  field.onChange([...currentValue, item.id as any]);
                                } else {
                                  field.onChange(
                                    currentValue.filter(
                                      (value) => value !== item.id
                                    )
                                  );
                                }
                              }}
                            />
                          </FormControl>
                          <FormLabel className="font-normal">
                            {item.label}
                          </FormLabel>
                        </FormItem>
                      ))}
                      <FormMessage /> 
                    </FormItem>
                  )}
                />

                <FormField
                  control={generatorForm.control}
                  name="includeMystery"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">Mystery Design Module</FormLabel>
                        <FormDescription>
                          Enable to generate at least 3 clues for every major conclusion. Also allows specifying mystery details below.
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                {includeMysteryValue && (
                  <Card className="p-4 bg-secondary/30">
                    <CardHeader className="p-2">
                      <CardTitle className="text-lg">Mystery Options</CardTitle>
                    </CardHeader>
                    <CardContent className="p-2 space-y-4">
                       <FormField
                          control={generatorForm.control}
                          name="mysteryToggles.redHerrings"
                          render={({ field }) => (
                            <FormItem className="flex flex-row items-center justify-between">
                              <FormLabel>Include Red Herrings</FormLabel>
                              <FormControl>
                                <Switch checked={field.value} onCheckedChange={field.onChange} />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={generatorForm.control}
                          name="mysteryToggles.proactiveClues"
                          render={({ field }) => (
                            <FormItem className="flex flex-row items-center justify-between">
                              <FormLabel>Include Proactive Clues</FormLabel>
                              <FormControl>
                                <Switch checked={field.value} onCheckedChange={field.onChange} />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={generatorForm.control}
                          name="mysteryToggles.emotionalStakes"
                          render={({ field }) => (
                            <FormItem className="flex flex-row items-center justify-between">
                              <FormLabel>Add Emotional Stakes</FormLabel>
                              <FormControl>
                                <Switch checked={field.value} onCheckedChange={field.onChange} />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                    </CardContent>
                  </Card>
                )}
                 <FormField
                    control={generatorForm.control}
                    name="dmNotesForFullAdventure"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>DM Notes for Full Adventure (Optional)</FormLabel>
                        <FormControl>
                            <Textarea
                            placeholder="Any specific requests, tone preferences, or details you want the AI to focus on for the full adventure narrative..."
                            className="resize-y min-h-[80px]"
                            {...field}
                            />
                        </FormControl>
                        <FormDescription>These notes will guide the AI when generating the Step 4 full adventure.</FormDescription>
                        <FormMessage />
                        </FormItem>
                    )}
                />

                <Button type="submit" disabled={isGeneratorLoading} className="w-full">
                  {isGeneratorLoading ? <LoadingSpinner /> : <><Sparkles className="mr-2 h-4 w-4" /> Generate {currentProject.projectType === "Campaign Arc" ? "Campaign Arc Overview" : "Quest/Act Outline"}</>}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        <Card className="sticky top-8 max-h-[calc(100vh-4rem)] overflow-y-auto">
          <CardHeader>
            <CardTitle className="text-2xl">Step 3: Generated {currentProject.projectType === "Campaign Arc" ? "Campaign Arc Overview" : currentProject.actTitle && typeof currentProject.actOrder === 'number' ? `Act ${currentProject.actOrder}: ${currentProject.actTitle} Outline` : `${currentProject.name} Outline`}</CardTitle>
            <CardDescription>Your AI-crafted outline. Use buttons to develop it or proceed to Step 4.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {isGeneratorLoading && (
              <div className="flex flex-col items-center justify-center h-64">
                <LoadingSpinner size={48} />
                <p className="mt-4 text-muted-foreground">Generating outline...</p>
              </div>
            )}
            {!isGeneratorLoading && !generatedQuest && (
              <Alert>
                <Zap className="h-4 w-4" />
                <AlertTitle>Ready to Generate Outline?</AlertTitle>
                <AlertDescription>
                  Fill out parameters and click "Generate Outline".
                </AlertDescription>
              </Alert>
            )}
            {generatedQuest && (
              <div className="space-y-6">
                <ScrollArea className="h-[400px] pr-4">
                  <div className="readable-content prose prose-sm prose-invert max-w-none">
                    <h2 className="text-2xl font-bold text-primary">{generatedQuest.title}</h2>
                    <Separator />
                    <div>
                      <h3 className="text-lg font-semibold mb-1">Summary</h3>
                      <p className="whitespace-pre-wrap">{generatedQuest.summary}</p>
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold mb-1">Adventure Hooks</h3>
                      <ul className="list-disc pl-5 space-y-1">
                        {generatedQuest.adventureHooks.map((hook, index) => <li key={index}>{hook}</li>)}
                      </ul>
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold mb-1">Possible Complications</h3>
                      <ul className="list-disc pl-5 space-y-1">
                        {generatedQuest.possibleComplications.map((comp, index) => <li key={index}>{comp}</li>)}
                      </ul>
                    </div>
                    {generatedQuest.clues && generatedQuest.clues.length > 0 && (
                      <div>
                        <h3 className="text-lg font-semibold mb-1">
                            {currentProject.projectType === "Campaign Arc" ? "Overarching Mysteries / Plot Points" : "Clues"}
                        </h3>
                        <ul className="list-disc pl-5 space-y-1">
                          {generatedQuest.clues.map((clue, index) => <li key={index}>{clue}</li>)}
                        </ul>
                      </div>
                    )}
                    <div>
                      <h3 className="text-lg font-semibold mb-1">Conclusion</h3>
                      <p className="whitespace-pre-wrap">{generatedQuest.conclusion}</p>
                    </div>
                    {generatedQuest.sirrEncounterFlowDetails && (
                      <div>
                        <h3 className="text-lg font-semibold mb-1 mt-3">S.I.R.R. Encounter Details</h3>
                        <p className="whitespace-pre-wrap text-xs">{generatedQuest.sirrEncounterFlowDetails}</p>
                      </div>
                    )}
                  </div>
                </ScrollArea>
                
                <PrintButton variant="outline" className="w-full" />
                <Separator className="my-2"/>
                <div className="space-y-2">
                    <h4 className="text-md font-semibold text-center">Continue Building This {currentProject.projectType === "Campaign Arc" ? "Campaign Arc" : "Quest/Act"}:</h4>
                    {(generatedQuest.clues && generatedQuest.clues.length > 0 || generatedQuest.mysteryToggles) && (
                         <Link href={`/projects/${projectId}/clue-web`} passHref legacyBehavior>
                            <Button variant="outline" className="w-full group text-sm">
                                <Network className="mr-2 h-4 w-4"/> Build Clue Web <ArrowRight className="ml-auto h-4 w-4 group-hover:translate-x-1 transition-transform" />
                            </Button>
                         </Link>
                    )}
                    {sirrIntegrationValue && sirrIntegrationValue.length > 0 && currentProject.projectType !== "Campaign Arc" && (
                         <Link href={`/projects/${projectId}/sirr-implementor`} passHref legacyBehavior>
                            <Button variant="outline" className="w-full group text-sm">
                                <Zap className="mr-2 h-4 w-4"/> S.I.R.R. Implementor <ArrowRight className="ml-auto h-4 w-4 group-hover:translate-x-1 transition-transform" />
                            </Button>
                         </Link>
                    )}
                     <Link href={`/projects/${projectId}/npc-generator`} passHref legacyBehavior>
                        <Button variant="outline" className="w-full group text-sm">
                           <NpcIcon className="mr-2 h-4 w-4"/> Create NPCs <ArrowRight className="ml-auto h-4 w-4 group-hover:translate-x-1 transition-transform" />
                        </Button>
                     </Link>
                      <Link href={`/projects/${projectId}/monster-generator`} passHref legacyBehavior>
                        <Button variant="outline" className="w-full group text-sm">
                           <Skull className="mr-2 h-4 w-4"/> Create Monsters <ArrowRight className="ml-auto h-4 w-4 group-hover:translate-x-1 transition-transform" />
                        </Button>
                     </Link>
                     <Link href={`/projects/${projectId}/encounter-builder`} passHref legacyBehavior>
                        <Button variant="outline" className="w-full group text-sm">
                           <Swords className="mr-2 h-4 w-4"/> Story Encounter Builder <ArrowRight className="ml-auto h-4 w-4 group-hover:translate-x-1 transition-transform" />
                        </Button>
                     </Link>
                     <Link href={`/projects/${projectId}/treasure-generator`} passHref legacyBehavior>
                        <Button variant="outline" className="w-full group text-sm">
                           <Gift className="mr-2 h-4 w-4"/> Generate Treasures <ArrowRight className="ml-auto h-4 w-4 group-hover:translate-x-1 transition-transform" />
                        </Button>
                     </Link>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
      
      <Separator />

      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Step 4: Full Adventure Narrative for {currentProject.projectType === "Campaign Arc" ? "Campaign Arc Overview" : currentProject.actTitle && typeof currentProject.actOrder === 'number' ? `Act ${currentProject.actOrder}: ${currentProject.actTitle}` : currentProject.name}</CardTitle>
          <CardDescription>
            Once the outline (Step 3) is approved and other elements (NPCs, Clues, S.I.R.R.) are developed, generate the full story.
            This will use all available data for project "{currentProject.name}". 
            For "Campaign Arcs", this will generate a more detailed narrative overview of the entire arc.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={handleGenerateFullAdventure} disabled={isFullAdventureLoading || !generatedQuest} className="w-full mb-4">
            {isFullAdventureLoading ? <LoadingSpinner /> : <FileText className="mr-2 h-4 w-4" />}
            Generate Full Narrative
          </Button>
          {isFullAdventureLoading && (
            <div className="flex flex-col items-center justify-center h-64">
              <LoadingSpinner size={48} />
              <p className="mt-4 text-muted-foreground">Weaving your epic tale... This may take a few moments.</p>
            </div>
          )}
          {!isFullAdventureLoading && !fullAdventureOutput && generatedQuest && (
            <Alert>
              <FileText className="h-4 w-4" />
              <AlertTitle>Ready to Generate Full Narrative?</AlertTitle>
              <AlertDescription>
                Click the button above to combine all your work into a detailed narrative.
                Optionally add DM notes in the Step 2 form to guide the AI.
              </AlertDescription>
            </Alert>
          )}
          {fullAdventureOutput && (
            <Card className="mt-4">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-xl">Full Narrative Output</CardTitle>
                 <PrintButton variant="outline" size="sm"/>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[600px] pr-4 readable-content prose prose-sm prose-invert max-w-none">
                  <ReactMarkdown
                     components={{
                        h1: ({node, ...props}) => <h1 className="text-2xl font-bold my-4" {...props} />,
                        h2: ({node, ...props}) => <h2 className="text-xl font-semibold my-3" {...props} />,
                        h3: ({node, ...props}) => <h3 className="text-lg font-medium my-2" {...props} />,
                        p: ({node, ...props}) => <p className="mb-2 last:mb-0" {...props} />,
                        ul: ({node, ...props}) => <ul className="list-disc pl-5 mb-2" {...props} />,
                        ol: ({node, ...props}) => <ol className="list-decimal pl-5 mb-2" {...props} />,
                        strong: ({node, ...props}) => <strong className="font-semibold" {...props} />,
                     }}
                  >
                    {fullAdventureOutput.fullAdventureText}
                  </ReactMarkdown>
                </ScrollArea>
              </CardContent>
            </Card>
          )}
        </CardContent>
        <CardFooter className="flex-col items-center gap-4">
             <Link href={`/projects/${projectId}/summary`} passHref legacyBehavior>
                <Button variant="outline" className="w-full sm:w-auto group">
                    <ClipboardList className="mr-2 h-4 w-4"/> View Project Summary
                </Button>
            </Link>
        </CardFooter>
      </Card>

    </div>
  );
}
