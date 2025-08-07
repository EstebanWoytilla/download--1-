
'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useForm, Controller, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form as RHForm, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { useParams } from 'next/navigation';
import { ScrollArea } from '@/components/ui/scroll-area';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Swords, LayoutDashboard, ScrollText, Users, Zap, Network, ClipboardList as SummaryIcon, Gift, Skull, ArrowRight, PlusCircle, Trash2, Sparkles, Lightbulb, Brain, ChevronDown, ListFilter, FolderOpen, Wand2, Palette, ListChecks, Plus, Minus, Edit3, DivideCircle, FileText, Send, Cpu, Server, Layers, Eye } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import type { GenerateQuestOutput } from '@/ai/flows/generate-quest';
import type { GenerateFullAdventureOutput } from '@/ai/schemas/full-adventure-types';
import { planEncounterArc } from '@/ai/flows/plan-encounter-arc';
import { planCreativeEncounterArc } from '@/ai/flows/plan-creative-encounter-arc';
import type { EncounterSlot, PlanEncounterArcInput, PlanEncounterArcOutput } from '@/ai/schemas/encounter-arc-planner-types';
import { suggestMonstersForEncounter, type EncounterMonsterSuggestionInput, type EncounterMonsterSuggestionOutput, type AISuggestedMonster } from '@/ai/flows/suggest-encounter-monsters';
import type { DisplayMonsterConceptOutput as MonsterData } from '../monster-generator/page';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogClose, DialogFooter } from "@/components/ui/dialog";
import type { ModelConfiguration, ModelConnection, GeneratorPreferences, GeneratorSpecificPreferences, GeneratorId } from '@/app/ai-settings/page';
import ReactMarkdown from 'react-markdown';
import { Badge } from '@/components/ui/badge';


interface Project {
  id: string;
  name: string;
  projectType?: 'Side Quest' | 'Main Quest' | 'Campaign Arc';
  createdAt: string;
  actTitle?: string;
  campaignName?: string;
  actOrder?: number;
}

interface PopulatedEncounterSlotMonster {
  monsterId: string; 
  name: string;
  count: number;
  crEstimate?: string; 
}

export interface PlannedEncounterSlotUI extends EncounterSlot {
  id: string; 
  monsters: PopulatedEncounterSlotMonster[];
}

const slotEditFormSchema = z.object({
  titleOrPurpose: z.string().min(1, "Title/Purpose is required."),
  narrativeJustification: z.string().min(1, "Narrative Justification is required."),
  suggestedDifficulty: z.enum(['Trivial', 'Easy', 'Medium', 'Hard', 'Deadly']),
  suggestedEnvironment: z.string().min(1, "Environment is required."),
});
type SlotEditFormValues = z.infer<typeof slotEditFormSchema>;

const customMonsterFormSchema = z.object({
  name: z.string().min(1, "Monster name is required."),
  count: z.coerce.number().min(1, "Count must be at least 1.").default(1),
});
type CustomMonsterFormValues = z.infer<typeof customMonsterFormSchema>;

const getGeneratedQuestLocalStorageKey = (id: string) => `questforge-quest-${id}`;
const getFullAdventureLocalStorageKey = (id: string) => `questforge-full-adventure-${id}`;
const getStoryEncountersKey = (id: string) => `questforge-story-encounters-${id}`;
const getMonstersKey = (id: string) => `questforge-monsters-${id}`;

const GoogleIcon = () => <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"></path><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"></path><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"></path><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"></path><path d="M1 1h22v22H1z" fill="none"></path></svg>;
const OpenAIIcon = () => <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4"><path d="M20.313 3.709a1.51 1.51 0 00-1.067-.439H4.754a1.51 1.51 0 00-1.067.439L4.755 4.77c-.3.3-.44.7-.44 1.067v12.388c0 .368.14.688.44 1.067l1.067 1.067a1.51 1.51 0 001.067.439h12.387a1.51 1.51 0 001.067-.439l1.067-1.067a1.51 1.51 0 00.439-1.067V5.836a1.51 1.51 0 00-.439-1.067zm-1.067 14.522H4.754V5.836h14.492zM8.66 9.324V7.98h6.682v1.344zm0 2.687V10.66h6.682v1.352zm0 2.688v-1.344h3.34v1.344z" fill="#30D5C8"></path></svg>;
const AnthropicIcon = () => <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4 text-[#A08ABF]"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z"></path></svg>;
const OllamaIcon = () => <Server className="h-4 w-4 text-orange-400" />;
const LMStudioIcon = () => <Layers className="h-4 w-4 text-teal-400" />;
const OpenRouterIcon = () => <Network className="h-4 w-4 text-indigo-400" />;
const GenericOpenAIIcon = () => <Cpu className="h-4 w-4 text-gray-400" />;

const staticConnectedProvider = { id: 'genkit-google-ai', name: 'Google AI Studio (Gemini)', key: 'genkit-google-ai', providerKey: 'genkit-google-ai', displayName: 'Google AI Studio (Gemini)', status: 'Connected (Implicitly via Genkit Config)'};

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

const getEffectiveAiConfigDisplay = ( toolId: string, generatorPreferences: GeneratorPreferences | null, modelConfigurations: ModelConfiguration[] | null, allConnections: ModelConnection[] | null ): { name: string; icon?: JSX.Element; baseModelId?: string; } => {
  let configIdToUse: string | undefined = undefined; let determinedSource: 'tool' | 'global' | 'app' = 'app'; let baseModelIdToReturn: string | undefined = undefined;
  const toolSpecificPrefs = generatorPreferences?.[toolId as GeneratorId] as GeneratorSpecificPreferences | undefined;
  if (toolSpecificPrefs?.assignedAiConfigId && toolSpecificPrefs.assignedAiConfigId !== 'use-global' && toolSpecificPrefs.assignedAiConfigId !== 'use-app-default') { configIdToUse = toolSpecificPrefs.assignedAiConfigId; determinedSource = 'tool';
  } else if (!toolSpecificPrefs?.assignedAiConfigId || toolSpecificPrefs.assignedAiConfigId === 'use-global') { if (generatorPreferences?.globalDefaultAiConfigId && generatorPreferences.globalDefaultAiConfigId !== 'use-genkit-default') { configIdToUse = generatorPreferences.globalDefaultAiConfigId; determinedSource = 'global'; } else { determinedSource = 'app'; configIdToUse = 'use-genkit-default'; }
  } else if (toolSpecificPrefs.assignedAiConfigId === 'use-app-default') { determinedSource = 'app'; configIdToUse = 'use-genkit-default'; }
  if (configIdToUse && configIdToUse !== 'use-genkit-default' && modelConfigurations && allConnections) {
    const foundConfig = modelConfigurations.find(mc => mc.id === configIdToUse);
    if (foundConfig) { const connection = allConnections.find(c => c.id === foundConfig.connectionId); baseModelIdToReturn = foundConfig.baseModelId; return { name: `${foundConfig.customName}${determinedSource === 'tool' ? '' : ` (via ${determinedSource} default)`}`, icon: getProviderIcon(connection?.providerKey), baseModelId: foundConfig.baseModelId, }; }
  }
  baseModelIdToReturn = 'googleai/gemini-2.0-flash';
  return { name: "App Default (Genkit - Google AI)", icon: getProviderIcon('genkit-google-ai'), baseModelId: baseModelIdToReturn };
};

const difficultyLevels: SlotEditFormValues['suggestedDifficulty'][] = ['Trivial', 'Easy', 'Medium', 'Hard', 'Deadly'];


export default function StoryEncounterBuilderPage() {
  const [isClient, setIsClient] = useState(false);
  const params = useParams();
  const projectId = params.projectId as string;
  const { toast } = useToast();

  const [currentProject, setCurrentProject] = useState<Project | null>(null);
  const [questContext, setQuestContext] = useState<GenerateQuestOutput | null>(null);
  const [fullAdventureNarrative, setFullAdventureNarrative] = useState<string | null>(null);
  const [projectMonsters, setProjectMonsters] = useState<MonsterData[]>([]);

  const [isLoadingArcAI, setIsLoadingArcAI] = useState(false);
  const [plannedEncounterSlots, setPlannedEncounterSlots] = useState<PlannedEncounterSlotUI[]>([]);

  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedSlotForDetailing, setSelectedSlotForDetailing] = useState<PlannedEncounterSlotUI | null>(null);

  const [isLoadingMonsterAI, setIsLoadingMonsterAI] = useState(false);
  const [aiMonsterSuggestions, setAIMonsterSuggestions] = useState<EncounterMonsterSuggestionOutput | null>(null);

  const [isContextDialogOpen, setIsContextDialogOpen] = useState(false);

  const [modelConfigurations, setModelConfigurations] = useState<ModelConfiguration[] | null>(null);
  const [userModelConnections, setUserModelConnections] = useState<ModelConnection[] | null>(null);
  const [generatorPreferences, setGeneratorPreferences] = useState<GeneratorPreferences | null>(null);
  const [effectiveConfigDisplayArcPlanner, setEffectiveConfigDisplayArcPlanner] = useState<{ name: string; icon?: JSX.Element; baseModelId?: string; }>({ name: "Loading...", icon: <LoadingSpinner size={16}/> });
  const [effectiveConfigDisplayMonsterSuggester, setEffectiveConfigDisplayMonsterSuggester] = useState<{ name: string; icon?: JSX.Element; baseModelId?: string; }>({ name: "Loading...", icon: <LoadingSpinner size={16}/> });
  const [pageSelectedAiConfigId, setPageSelectedAiConfigId] = useState<string>('use-effective-default');


  const slotEditForm = useForm<SlotEditFormValues>({
    resolver: zodResolver(slotEditFormSchema),
    defaultValues: {
        titleOrPurpose: '',
        narrativeJustification: '',
        suggestedDifficulty: 'Medium',
        suggestedEnvironment: '',
    }
  });

  const customMonsterForm = useForm<CustomMonsterFormValues>({
    resolver: zodResolver(customMonsterFormSchema),
    defaultValues: { name: '', count: 1 },
  });

  useEffect(() => {
    setIsClient(true);
    if (projectId) {
      const storedProjects = localStorage.getItem('questforge-projects');
      let loadedProjectMonsters: MonsterData[] = [];
      if (storedProjects) {
        const projectsList: Project[] = JSON.parse(storedProjects);
        const proj = projectsList.find(p => p.id === projectId);
        if (proj) {
          setCurrentProject(proj);
          let title = `Encounter Builder - ${proj.name} | QuestForge AI`;
           if (proj.actTitle && proj.campaignName && typeof proj.actOrder === 'number') {
               title = `Encounter Builder - Act ${proj.actOrder}: ${proj.actTitle} (${proj.campaignName}) | QuestForge AI`;
           } else if (proj.projectType === 'Campaign Arc') {
               title = `Encounter Builder - Campaign: ${proj.name} | QuestForge AI`;
           }
           document.title = title;
        } else { document.title = "Encounter Builder | QuestForge AI"; }
      }

      const questKey = getGeneratedQuestLocalStorageKey(projectId);
      const storedQuest = localStorage.getItem(questKey);
      if (storedQuest) setQuestContext(JSON.parse(storedQuest));

      const adventureKey = getFullAdventureLocalStorageKey(projectId);
      const storedAdventure = localStorage.getItem(adventureKey);
      if (storedAdventure) {
        const parsedAdventure: GenerateFullAdventureOutput = JSON.parse(storedAdventure);
        setFullAdventureNarrative(parsedAdventure.fullAdventureText);
      }

      const monstersKey = getMonstersKey(projectId);
      const storedMonsters = localStorage.getItem(monstersKey);
      if (storedMonsters) {
        try {
          loadedProjectMonsters = JSON.parse(storedMonsters);
          setProjectMonsters(loadedProjectMonsters);
        } catch (e) {
          console.error("Error parsing project monsters from localStorage:", e);
          setProjectMonsters([]);
        }
      } else {
        setProjectMonsters([]);
      }

      const encountersKey = getStoryEncountersKey(projectId);
      const storedEncounters = localStorage.getItem(encountersKey);
      if (storedEncounters) {
        try {
          const parsedData: any[] = JSON.parse(storedEncounters);
          if (!Array.isArray(parsedData)) {
            console.warn("Stored encounters data is not an array. Resetting to empty.");
            setPlannedEncounterSlots([]);
          } else {
            const migratedSlots: PlannedEncounterSlotUI[] = parsedData.map((item: any, index: number) => {
              if (typeof item !== 'object' || item === null) {
                  console.warn("Non-object item found in story encounters, discarding:", item);
                  return null;
              }

              const defaultSlot: Omit<PlannedEncounterSlotUI, 'id' | 'slotNumber'> = {
                  titleOrPurpose: "Untitled Encounter",
                  narrativeJustification: "No justification provided.",
                  suggestedDifficulty: 'Medium',
                  suggestedEnvironment: "Unknown environment",
                  monsters: [],
              };

              let currentSlotData = { ...defaultSlot, ...item };
              currentSlotData.id = item.id || `migrated-slot-${Date.now()}-${index}`;
              currentSlotData.slotNumber = typeof item.slotNumber === 'number' ? item.slotNumber : (index + 1);

              if (item.monsterIds && Array.isArray(item.monsterIds) && (!item.monsters || item.monsters.length === 0)) {
                currentSlotData.monsters = (item.monsterIds as string[]).map((monsterId: string) => {
                  const monsterDetail = loadedProjectMonsters.find(pm => pm.id === monsterId);
                  return {
                    monsterId: monsterId,
                    name: monsterDetail?.name || `Unknown (ID: ${monsterId.substring(0,6)}...)`,
                    count: 1, 
                    crEstimate: monsterDetail?.generationInput?.challengeRating || "N/A"
                  };
                });
              } else if (item.monsters && Array.isArray(item.monsters)) {
                  currentSlotData.monsters = item.monsters.map((m: any) => {
                      if (typeof m === 'object' && m !== null && m.monsterId && m.name) {
                          return {
                              monsterId: m.monsterId,
                              name: m.name,
                              count: typeof m.count === 'number' && m.count > 0 ? m.count : 1,
                              crEstimate: m.crEstimate || 'N/A'
                          };
                      }
                      console.warn("Malformed monster object in slot, discarding:", m);
                      return null;
                  }).filter((m: PopulatedEncounterSlotMonster | null): m is PopulatedEncounterSlotMonster => m !== null);
              } else {
                  currentSlotData.monsters = [];
              }
              return currentSlotData as PlannedEncounterSlotUI;
            }).filter((slot: PlannedEncounterSlotUI | null): slot is PlannedEncounterSlotUI => slot !== null);
            setPlannedEncounterSlots(migratedSlots);
          }
        } catch (e) {
          console.error("Error parsing or migrating story encounters from localStorage:", e);
          localStorage.removeItem(encountersKey); 
          setPlannedEncounterSlots([]);
          toast({
            title: "Encounter Data Error",
            description: "There was an issue loading saved encounters. Data has been reset. Please re-plan your arc.",
            variant: "destructive",
            duration: 7000,
          });
        }
      } else {
         setPlannedEncounterSlots([]);
      }

      const storedConfigsData = localStorage.getItem('questforge-model-configurations');
      if (storedConfigsData) setModelConfigurations(JSON.parse(storedConfigsData)); else setModelConfigurations([]);
      const storedConnectionsData = localStorage.getItem('questforge-model-connections');
      if (storedConnectionsData) setUserModelConnections(JSON.parse(storedConnectionsData)); else setUserModelConnections([]);
      const storedGeneratorPrefsData = localStorage.getItem('questforge-generator-preferences');
      if (storedGeneratorPrefsData) setGeneratorPreferences(JSON.parse(storedGeneratorPrefsData)); else setGeneratorPreferences({ globalDefaultAiConfigId: 'use-genkit-default' });
    }
  }, [projectId, toast]);

  useEffect(() => {
    if (isClient && projectId) {
      localStorage.setItem(getStoryEncountersKey(projectId), JSON.stringify(plannedEncounterSlots));
    }
  }, [plannedEncounterSlots, isClient, projectId]);

  useEffect(() => {
    if (isClient && modelConfigurations !== null && userModelConnections !== null && generatorPreferences !== null) {
      const allConns = [ staticConnectedProvider as ModelConnection, ...(userModelConnections || []) ];
      setEffectiveConfigDisplayArcPlanner(getEffectiveAiConfigDisplay('EncounterArcPlanner', generatorPreferences, modelConfigurations, allConns));
      setEffectiveConfigDisplayMonsterSuggester(getEffectiveAiConfigDisplay('StoryEncounterBuilder', generatorPreferences, modelConfigurations, allConns));
    }
  }, [isClient, modelConfigurations, userModelConnections, generatorPreferences]);

  const getModelIdAndTokens = (purpose: 'arcPlanner' | 'monsterSuggester') => {
    let modelId: string | undefined = undefined;
    let maxTokens: number | undefined = undefined;
    const effectiveConfig = purpose === 'arcPlanner' ? effectiveConfigDisplayArcPlanner : effectiveConfigDisplayMonsterSuggester;

    if (pageSelectedAiConfigId !== 'use-effective-default' && modelConfigurations) {
      const selectedConfig = modelConfigurations.find(mc => mc.id === pageSelectedAiConfigId);
      modelId = selectedConfig?.baseModelId;
    } else if (effectiveConfig.baseModelId) {
      modelId = effectiveConfig.baseModelId;
    }

    if (isClient) {
        const storedMaxTokens = localStorage.getItem('questforge-global-max-output-tokens');
        if (storedMaxTokens) {
            const parsed = parseInt(storedMaxTokens, 10);
            if (!isNaN(parsed) && parsed > 0) maxTokens = parsed;
        }
    }
    return { modelId, maxOutputTokens: maxTokens };
  };

  const handleAISuggestEncounterArc = async (creative: boolean = false) => {
    if (!questContext) {
      toast({ title: "Missing Context", description: "Quest Outline not found. Please generate it first in the Quest Design Studio.", variant: "destructive", duration: 6000 });
      return;
    }
    setIsLoadingArcAI(true);
    setPlannedEncounterSlots([]);
    setSelectedSlotForDetailing(null);
    try {
      const { modelId, maxOutputTokens } = getModelIdAndTokens('arcPlanner');
      const input: PlanEncounterArcInput = {
        questOutline: questContext,
        questSummary: questContext.summary,
        fullAdventureNarrative: fullAdventureNarrative || undefined,
        genre: questContext.genreForContext,
        settingStyle: questContext.settingStyleForContext,
        playerLevelRange: questContext.playerLevelRangeForContext,
        projectScope: currentProject?.projectType,
        dmNotes: questContext.dmNotesForFullAdventure,
        modelId: modelId,
        maxOutputTokens: maxOutputTokens,
      };
      const flowToCall = creative ? planCreativeEncounterArc : planEncounterArc;
      const result: PlanEncounterArcOutput = await flowToCall(input);
      const uiSlots: PlannedEncounterSlotUI[] = result.suggestedEncounterSlots.map((slot, index) => ({
        ...slot,
        id: `ai-slot-${Date.now()}-${index}`,
        monsters: [],
      }));
      setPlannedEncounterSlots(uiSlots);
      toast({ title: `${creative ? "Creative " : ""}Encounter Arc Suggested`, description: `${uiSlots.length} slots planned. ${result.overallPacingNotes || ''}` });
    } catch (error) {
      console.error("Error suggesting encounter arc:", error);
      toast({ title: `AI ${creative ? "Creative " : ""}Arc Suggestion Error`, description: "Could not get arc suggestions.", variant: "destructive" });
    }
    setIsLoadingArcAI(false);
  };

  const handleAddManualSlot = () => {
    const newSlot: PlannedEncounterSlotUI = {
      id: `manual-slot-${Date.now()}`,
      slotNumber: plannedEncounterSlots.length + 1,
      titleOrPurpose: "New Custom Encounter",
      narrativeJustification: "User-defined encounter point.",
      suggestedDifficulty: 'Medium',
      suggestedEnvironment: "To be defined",
      monsters: [],
    };
    setPlannedEncounterSlots(prev => [...prev, newSlot]);
    openDetailModal(newSlot);
  };

  const openDetailModal = (slot: PlannedEncounterSlotUI) => {
    setSelectedSlotForDetailing(slot);
    slotEditForm.reset({
      titleOrPurpose: slot.titleOrPurpose,
      narrativeJustification: slot.narrativeJustification,
      suggestedDifficulty: slot.suggestedDifficulty,
      suggestedEnvironment: slot.suggestedEnvironment,
    });
    setAIMonsterSuggestions(null);
    customMonsterForm.reset();
    setIsDetailModalOpen(true);
  };


  const handleDeleteSlot = (slotId: string) => {
    setPlannedEncounterSlots(prev => prev.filter(s => s.id !== slotId).map((s, index) => ({ ...s, slotNumber: index + 1 })));
    if (selectedSlotForDetailing?.id === slotId) {
      setSelectedSlotForDetailing(null);
      setIsDetailModalOpen(false);
    }
    toast({ title: "Encounter Slot Removed", variant: "destructive" });
  };

  const onSaveSlotDetailsInModal = (data: SlotEditFormValues) => { 
    if (!selectedSlotForDetailing) return;
    setSelectedSlotForDetailing(prevSlot => {
        if (!prevSlot) return null;
        return { ...prevSlot, ...data, monsters: prevSlot.monsters }; 
    });
  };

  const handleSaveChangesToEncounter = () => { 
    if (!selectedSlotForDetailing) return;
    
    const formValues = slotEditForm.getValues();
    const fullyUpdatedSlot: PlannedEncounterSlotUI = {
      ...selectedSlotForDetailing,
      titleOrPurpose: formValues.titleOrPurpose,
      narrativeJustification: formValues.narrativeJustification,
      suggestedDifficulty: formValues.suggestedDifficulty,
      suggestedEnvironment: formValues.suggestedEnvironment,
    };

    setPlannedEncounterSlots(prevSlots =>
        prevSlots.map(s => (s.id === fullyUpdatedSlot.id ? fullyUpdatedSlot : s))
    );
    setIsDetailModalOpen(false);
    setSelectedSlotForDetailing(null);
    toast({ title: "Encounter Slot Saved", description: `All changes for "${fullyUpdatedSlot.titleOrPurpose}" applied to the arc.` });
  };


  const handleAISuggestMonstersForSlot = async () => {
    if (!selectedSlotForDetailing) {
      toast({ title: "No Slot Selected", description: "Please select an encounter slot first.", variant: "destructive" });
      return;
    }
    setIsLoadingMonsterAI(true);
    setAIMonsterSuggestions(null);
    try {
      const { modelId, maxOutputTokens } = getModelIdAndTokens('monsterSuggester');
      const slotDetails = slotEditForm.getValues(); 

      const input: EncounterMonsterSuggestionInput = {
        encounterDifficulty: slotDetails.suggestedDifficulty,
        encounterEnvironment: slotDetails.suggestedEnvironment,
        encounterDescription: slotDetails.titleOrPurpose + ". Justification: " + slotDetails.narrativeJustification,
        questSummary: questContext?.summary,
        existingProjectMonsterNames: projectMonsters.map(m => m.name),
        averagePartyLevel: parseInt(questContext?.playerLevelRangeForContext?.split('-')[0] || '3'),
        partySize: 4, 
        targetMonsterCount: 3, 
        modelId: modelId,
        maxOutputTokens: maxOutputTokens,
      };
      const result = await suggestMonstersForEncounter(input);
      setAIMonsterSuggestions(result);
      toast({ title: "AI Monster Suggestions Ready", description: "Review suggestions to add to the selected encounter slot." });
    } catch (error) {
      console.error("Error suggesting monsters:", error);
      toast({ title: "AI Monster Suggestion Error", variant: "destructive" });
    }
    setIsLoadingMonsterAI(false);
  };

  const addMonsterToSelectedSlot = (monsterName: string, crEstimate?: string, count: number = 1) => {
    if (!selectedSlotForDetailing) return;

    setSelectedSlotForDetailing(prevSlot => {
      if (!prevSlot) return null;
      const existingMonsterInSlot = prevSlot.monsters.find(m => m.name === monsterName);
      let updatedMonsters;

      if (existingMonsterInSlot) {
        updatedMonsters = prevSlot.monsters.map(m =>
          m.name === monsterName ? { ...m, count: m.count + count } : m
        );
      } else {
        const projectMonster = projectMonsters.find(pm => pm.name === monsterName);
        updatedMonsters = [
          ...prevSlot.monsters,
          { monsterId: projectMonster?.id || `custom-${monsterName.replace(/\s+/g, '-')}-${Date.now()}`, name: monsterName, count: count, crEstimate: projectMonster?.generationInput?.challengeRating || crEstimate || "N/A" },
        ];
      }
      return { ...prevSlot, monsters: updatedMonsters };
    });
  };

  const addCustomMonsterToSelectedSlot = (data: CustomMonsterFormValues) => {
    if (!selectedSlotForDetailing) return;
    const monsterName = data.name.trim();
    const count = data.count;
    addMonsterToSelectedSlot(monsterName, "Custom", count);
    customMonsterForm.reset();
  };

  const updateMonsterCountInSlot = (monsterName: string, newCount: number) => {
    if (!selectedSlotForDetailing || newCount < 0) return;
    setSelectedSlotForDetailing(prevSlot => {
        if (!prevSlot) return null;
        let updatedMonsters;
        if (newCount === 0) {
        updatedMonsters = prevSlot.monsters.filter(m => m.name !== monsterName);
        } else {
        updatedMonsters = prevSlot.monsters.map(m =>
            m.name === monsterName ? { ...m, count: newCount } : m
        );
        }
        return { ...prevSlot, monsters: updatedMonsters };
    });
  };

  if (!isClient) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Swords className="h-16 w-16 animate-pulse text-primary" />
      </div>
    );
  }

  const projectPageDisplayName = currentProject?.actTitle && currentProject?.campaignName && typeof currentProject?.actOrder === 'number'
    ? `Act ${currentProject.actOrder}: ${currentProject.actTitle} (Campaign: ${currentProject.campaignName})`
    : currentProject?.projectType === 'Campaign Arc'
    ? `Campaign Arc: ${currentProject.name}`
    : `Quest: ${currentProject?.name || 'Unknown Project'}`;
  
  const allAvailableConnections = userModelConnections ? [staticConnectedProvider as ModelConnection, ...userModelConnections] : [staticConnectedProvider as ModelConnection];

  return (
    <div className="container mx-auto py-8 space-y-8">
      <Card className="shadow-xl">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <DivideCircle className="h-8 w-8 text-primary" />
              <div>
                <CardTitle className="text-3xl">Story Encounter Arc Builder</CardTitle>
                <CardDescription className="text-lg">{projectPageDisplayName}</CardDescription>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
                <Dialog open={isContextDialogOpen} onOpenChange={setIsContextDialogOpen}>
                    <DialogTrigger asChild>
                        <Button variant="outline" size="sm" className="group shrink-0">
                            <Eye className="mr-2 h-4 w-4"/> View Quest Context
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[600px]">
                        <DialogHeader>
                        <DialogTitle>Quest & Adventure Context</DialogTitle>
                        <DialogDescription>
                            This information is used by the AI to suggest encounter arcs and monsters.
                        </DialogDescription>
                        </DialogHeader>
                        <ScrollArea className="max-h-[60vh] pr-4 my-4">
                        <div className="space-y-4 text-sm py-4 prose prose-sm dark:prose-invert max-w-none">
                            {questContext ? (
                            <>
                                <div>
                                <h4 className="font-semibold text-primary !mt-0">Quest Outline: {questContext.title}</h4>
                                <p className="text-xs text-muted-foreground"><strong>Summary:</strong> {questContext.summary}</p>
                                <p className="text-xs text-muted-foreground"><strong>Genre:</strong> {questContext.genreForContext}, <strong>Setting:</strong> {questContext.settingStyleForContext}, <strong>Levels:</strong> {questContext.playerLevelRangeForContext}</p>
                                </div>
                                <Separator />
                            </>
                            ) : <p className="text-muted-foreground italic">No Quest Outline data found for this project.</p>}

                            {fullAdventureNarrative ? (
                            <>
                                <div>
                                <h4 className="font-semibold text-primary">Full Adventure Narrative (Excerpt)</h4>
                                <ReactMarkdown>{fullAdventureNarrative.substring(0, 1000) + (fullAdventureNarrative.length > 1000 ? '...' : '')}</ReactMarkdown>
                                </div>
                            </>
                            ) : <p className="text-muted-foreground italic">No Full Adventure Narrative data found for this project.</p>}
                        </div>
                        </ScrollArea>
                        <DialogFooter>
                            <DialogClose asChild>
                                <Button type="button" variant="outline">Close</Button>
                            </DialogClose>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
                 <Link href={`/projects/${projectId}/dashboard`} passHref legacyBehavior>
                    <Button variant="outline" size="sm" className="group shrink-0">
                        <LayoutDashboard className="mr-2 h-4 w-4"/> Project Dashboard
                    </Button>
                </Link>
            </div>
          </div>
          <CardDescription className="pt-2">
            Step 1: Plan your encounter arc using AI suggestions or manual additions. Step 2: Detail each slot with monsters and narrative specifics by clicking the Edit icon.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Card className="border-accent/50 bg-accent/10">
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
                        toast({ title: "AI Config Selected", description: `Using "${selectedConfig?.customName || value}" for the next AI suggestion on this page.`});
                      } else {
                        const effectiveDisplay = getEffectiveAiConfigDisplay('EncounterArcPlanner', generatorPreferences, modelConfigurations, allAvailableConnections); // Using ArcPlanner's default for display reset
                        toast({ title: "AI Config Reset", description: `Using default AI configuration: "${effectiveDisplay.name}".`});
                      }
                    }}
                  >
                    <SelectTrigger className="w-full sm:w-auto flex-grow min-w-[250px]">
                      <SelectValue placeholder="Select AI Configuration..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="use-effective-default">
                        <div className="flex items-center gap-2">
                          {effectiveConfigDisplayArcPlanner.icon || <Cpu className="h-4 w-4" />}
                          <span>Default: Arc Planner - {effectiveConfigDisplayArcPlanner.name}</span>
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          {effectiveConfigDisplayMonsterSuggester.icon || <Cpu className="h-4 w-4" />}
                          <span className="text-xs opacity-80">Default: Monster Suggester - {effectiveConfigDisplayMonsterSuggester.name}</span>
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
                        <div className="p-2 text-xs text-center text-muted-foreground">No custom configurations found.</div>
                      )}
                    </SelectContent>
                  </Select>
                </div>
              <p className="text-xs text-muted-foreground mt-2">
                Select an AI model configuration for AI suggestions on this page. This choice is temporary.
              </p>
            </CardContent>
          </Card>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Step 1: Plan Your Encounter Arc</CardTitle>
          <CardDescription>Define the sequence of encounters for your story. Click a slot's edit icon to open its details below.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-2 mb-4">
            <Button onClick={() => handleAISuggestEncounterArc(false)} disabled={isLoadingArcAI || !questContext} className="flex-1">
              {isLoadingArcAI ? <LoadingSpinner /> : <Sparkles className="mr-2 h-4 w-4" />} AI Suggest Encounter Arc
            </Button>
            <Button onClick={() => handleAISuggestEncounterArc(true)} disabled={isLoadingArcAI || !questContext} className="flex-1" variant="outline">
              {isLoadingArcAI ? <LoadingSpinner /> : <Wand2 className="mr-2 h-4 w-4" />} AI Suggest Creative Arc
            </Button>
            <Button onClick={handleAddManualSlot} variant="outline" className="flex-1">
              <PlusCircle className="mr-2 h-4 w-4" /> Add Encounter Slot Manually
            </Button>
          </div>
          {!questContext && (
            <Alert variant="destructive" className="mb-4">
                <ScrollText className="h-4 w-4"/>
                <AlertTitle>Quest Outline Missing!</AlertTitle>
                <AlertDescription>
                The AI needs a quest outline to suggest an encounter arc. Please create one in the
                <Link href={`/projects/${projectId}/quest-generator`} className="font-semibold underline hover:text-destructive-foreground/80 ml-1">Quest Design Studio</Link> first.
                </AlertDescription>
            </Alert>
          )}
          <Separator className="my-4" />
          <FormLabel>Encounter Slots ({plannedEncounterSlots.length})</FormLabel>
          {plannedEncounterSlots.length === 0 && !isLoadingArcAI ? (
            <p className="text-sm text-muted-foreground mt-2 text-center py-4">No encounter slots planned yet. Use the buttons above to start.</p>
          ) : isLoadingArcAI && plannedEncounterSlots.length === 0 ? (
             <div className="flex items-center justify-center text-sm text-muted-foreground mt-2 py-4">
                <LoadingSpinner className="mr-2"/> Fetching AI arc suggestions...
            </div>
          ) : (
            <ScrollArea className="h-[300px] border rounded-md p-3 mt-2 bg-muted/20">
              <div className="space-y-3">
                {plannedEncounterSlots.map((slot: PlannedEncounterSlotUI, index: number) => (
                  <Card
                    key={slot.id}
                    className={`hover:shadow-lg transition-shadow ${selectedSlotForDetailing?.id === slot.id ? 'border-primary ring-2 ring-primary shadow-lg' : 'border-border'}`}
                  >
                    <CardHeader className="p-3">
                      <div className="flex justify-between items-start">
                        <div onClick={() => openDetailModal(slot)} className="flex-grow cursor-pointer">
                          <CardTitle className="text-md">
                            {slot.slotNumber}. {slot.titleOrPurpose} <Badge variant="outline" className="ml-2 text-xs">{slot.suggestedDifficulty}</Badge>
                          </CardTitle>
                          <CardDescription className="text-xs mt-1">Environment: {slot.suggestedEnvironment}</CardDescription>
                        </div>
                         <div className="flex items-center gap-1 shrink-0">
                            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openDetailModal(slot)} title="Detail & Add Monsters">
                                <Edit3 className="h-4 w-4"/>
                            </Button>
                            <AlertDialog onOpenChange={(open) => !open && slotEditForm.clearErrors()}>
                            <AlertDialogTrigger asChild onClick={(e) => e.stopPropagation()}>
                                <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10 h-7 w-7">
                                <Trash2 className="h-4 w-4" />
                                </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                <AlertDialogTitle>Delete Slot "{slot.titleOrPurpose}"?</AlertDialogTitle>
                                <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDeleteSlot(slot.id)} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                            </AlertDialog>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="p-3 pt-0" onClick={() => openDetailModal(slot)}>
                       <p className="text-xs text-muted-foreground truncate">{slot.narrativeJustification}</p>
                       {slot.monsters.length > 0 && (
                            <div className="mt-1.5">
                                <span className="text-xs font-medium">Monsters: </span> 
                                {slot.monsters.slice(0, 3).map((m: PopulatedEncounterSlotMonster) => <Badge key={m.monsterId} variant="secondary" className="mr-1 text-xs">{m.count}x {m.name}</Badge>)}
                                {slot.monsters.length > 3 && <Badge variant="outline" className="text-xs">+{slot.monsters.length - 3} more</Badge>}
                            </div>
                        )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>

      <Dialog open={isDetailModalOpen} onOpenChange={(isOpen) => { if(!isOpen) slotEditForm.clearErrors(); setIsDetailModalOpen(isOpen); }}>
        <DialogContent className="sm:max-w-3xl max-h-[90vh] flex flex-col">
            <DialogHeader>
                <DialogTitle>Step 2: Detail Encounter Slot - {selectedSlotForDetailing?.titleOrPurpose || "N/A"}</DialogTitle>
                <DialogDescription>
                    Refine the details for this encounter slot and populate it with monsters. Changes to text fields update live; click "Save Changes to Encounter" to finalize for the arc.
                </DialogDescription>
            </DialogHeader>
            <ScrollArea className="flex-grow pr-6 -mr-6">
                {selectedSlotForDetailing && (
                  <div className="space-y-6 py-4">
                    <RHForm {...slotEditForm}>
                        <form onChange={() => onSaveSlotDetailsInModal(slotEditForm.getValues())} className="space-y-4 p-4 border rounded-md bg-card">
                        <FormField control={slotEditForm.control} name="titleOrPurpose" render={({ field }) => (
                            <FormItem><FormLabel>Title / Purpose</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                        <FormField control={slotEditForm.control} name="narrativeJustification" render={({ field }) => (
                            <FormItem><FormLabel>Narrative Justification</FormLabel><FormControl><Textarea {...field} className="min-h-[80px]" /></FormControl><FormMessage /></FormItem>
                        )} />
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <FormField control={slotEditForm.control} name="suggestedDifficulty" render={({ field }) => (
                            <FormItem><FormLabel>Difficulty</FormLabel>
                                <Select onValueChange={(val) => { field.onChange(val); onSaveSlotDetailsInModal({...slotEditForm.getValues(), suggestedDifficulty: val as any}); }} value={field.value}>
                                <FormControl><SelectTrigger><SelectValue/></SelectTrigger></FormControl>
                                <SelectContent>{difficultyLevels.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
                                </Select><FormMessage />
                            </FormItem>
                            )} />
                            <FormField control={slotEditForm.control} name="suggestedEnvironment" render={({ field }) => (
                            <FormItem><FormLabel>Environment</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                            )} />
                        </div>
                        </form>
                    </RHForm>

                    <Separator />

                    <div>
                        <h3 className="text-lg font-semibold mb-2">Populate Slot with Monsters</h3>
                        <Button onClick={handleAISuggestMonstersForSlot} disabled={isLoadingMonsterAI} className="w-full mb-4">
                        {isLoadingMonsterAI ? <LoadingSpinner /> : <Sparkles className="mr-2 h-4 w-4" />} AI Suggest Monsters for this Slot
                        </Button>

                        {isLoadingMonsterAI && !aiMonsterSuggestions && <div className="text-center text-muted-foreground"><LoadingSpinner className="mr-2"/> Thinking...</div>}

                        {aiMonsterSuggestions && (
                        <Card className="mb-4 bg-muted/30">
                            <CardHeader className="p-3"><CardTitle className="text-md">AI Monster Suggestions</CardTitle></CardHeader>
                            <CardContent className="p-3 space-y-2 max-h-60 overflow-y-auto">
                            {aiMonsterSuggestions.suggestedMonsters.map((sugg: AISuggestedMonster, idx: number) => (
                                <div key={idx} className="p-2 border rounded-md bg-card text-xs flex justify-between items-center">
                                <div>
                                    <p><strong>Name:</strong> {sugg.name} (Count: {sugg.count || 1})</p>
                                    {sugg.crEstimate && <p><strong>Est. CR:</strong> {sugg.crEstimate}</p>}
                                    {sugg.role && <p><strong>Role:</strong> {sugg.role}</p>}
                                    {sugg.reasoning && <p><strong>Reasoning:</strong> {sugg.reasoning}</p>}
                                </div>
                                <Button size="sm" variant="outline" onClick={() => addMonsterToSelectedSlot(sugg.name, sugg.crEstimate, sugg.count || 1)}><Plus className="h-3 w-3 mr-1"/>Add</Button>
                                </div>
                            ))}
                            {aiMonsterSuggestions.overallEncounterNotes && <p className="text-xs italic mt-2"><strong>Overall Notes:</strong> {aiMonsterSuggestions.overallEncounterNotes}</p>}
                            </CardContent>
                        </Card>
                        )}

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        {projectMonsters.length > 0 && (
                            <Card>
                            <CardHeader className="p-3"><CardTitle className="text-sm">Add from Project Monsters ({projectMonsters.length})</CardTitle></CardHeader>
                            <CardContent className="p-3 max-h-48 overflow-y-auto">
                                {projectMonsters.map(monster => (
                                <div key={monster.id} className="flex justify-between items-center py-1 text-xs">
                                    <span>{monster.name} (CR {monster.generationInput?.challengeRating || 'N/A'})</span>
                                    <Button size="sm" variant="ghost" onClick={() => addMonsterToSelectedSlot(monster.name)}><Plus className="h-3 w-3"/></Button>
                                </div>
                                ))}
                            </CardContent>
                            </Card>
                        )}
                        <Card>
                            <CardHeader className="p-3"><CardTitle className="text-sm">Add Custom Monster</CardTitle></CardHeader>
                            <CardContent className="p-3">
                            <RHForm {...customMonsterForm}>
                                <form onSubmit={customMonsterForm.handleSubmit(addCustomMonsterToSelectedSlot)} className="space-y-2 text-xs">
                                <FormField control={customMonsterForm.control} name="name" render={({ field }) => (
                                    <FormItem><FormLabel className="sr-only">Monster Name</FormLabel><FormControl><Input {...field} placeholder="Custom Monster Name" className="h-8 text-xs"/></FormControl><FormMessage/></FormItem>
                                )}/>
                                <FormField control={customMonsterForm.control} name="count" render={({ field }) => (
                                    <FormItem><FormLabel className="sr-only">Count</FormLabel><FormControl><Input type="number" {...field} placeholder="Count" className="h-8 text-xs w-20"/></FormControl><FormMessage/></FormItem>
                                )}/>
                                <Button type="submit" size="sm" variant="secondary"><Plus className="h-3 w-3 mr-1"/>Add Custom</Button>
                                </form>
                            </RHForm>
                            </CardContent>
                        </Card>
                        </div>

                        <Separator className="my-4"/>
                        <h4 className="text-md font-semibold mb-2">Current Monsters in "{selectedSlotForDetailing.titleOrPurpose}" ({selectedSlotForDetailing.monsters.reduce((acc, m) => acc + m.count, 0)} total)</h4>
                        {selectedSlotForDetailing.monsters.length === 0 ? <p className="text-xs text-muted-foreground">No monsters added to this slot yet.</p> : (
                        <div className="space-y-2 max-h-48 overflow-y-auto pr-2">
                            {selectedSlotForDetailing.monsters.map((monster: PopulatedEncounterSlotMonster) => (
                            <div key={monster.monsterId} className="p-2 border rounded-md bg-muted/30 text-xs flex justify-between items-center">
                                <div>
                                <p><strong>{monster.name}</strong> (CR: {monster.crEstimate || 'N/A'})</p>
                                </div>
                                <div className="flex items-center gap-1">
                                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => updateMonsterCountInSlot(monster.name, monster.count - 1)} disabled={monster.count <= 0}><Minus className="h-3 w-3"/></Button>
                                <span className="w-5 text-center">{monster.count}</span>
                                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => updateMonsterCountInSlot(monster.name, monster.count + 1)}><Plus className="h-3 w-3"/></Button>
                                <Button variant="ghost" size="icon" className="text-destructive h-6 w-6" onClick={() => updateMonsterCountInSlot(monster.name, 0)}><Trash2 className="h-3 w-3"/></Button>
                                </div>
                            </div>
                            ))}
                        </div>
                        )}
                    </div>
                    </div>
                )}
            </ScrollArea>
            <DialogFooter className="pt-4 border-t mt-auto">
                <Button type="button" variant="outline" onClick={() => setIsDetailModalOpen(false)}>Cancel</Button>
                <Button type="button" onClick={handleSaveChangesToEncounter}>Save Changes to Encounter</Button>
            </DialogFooter>
        </DialogContent>
      </Dialog>


      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Next Steps & Project Tools</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          <Link href={`/projects/${projectId}/quest-generator`} passHref legacyBehavior><Button variant="outline" className="w-full group text-sm"><ScrollText className="mr-2 h-4 w-4"/> Quest Design Studio <ArrowRight className="ml-auto h-4 w-4 group-hover:translate-x-1 transition-transform" /></Button></Link>
          <Link href={`/projects/${projectId}/npc-generator`} passHref legacyBehavior><Button variant="outline" className="w-full group text-sm"><Users className="mr-2 h-4 w-4"/> NPC Generator <ArrowRight className="ml-auto h-4 w-4 group-hover:translate-x-1 transition-transform" /></Button></Link>
          <Link href={`/projects/${projectId}/monster-generator`} passHref legacyBehavior><Button variant="outline" className="w-full group text-sm"><Skull className="mr-2 h-4 w-4"/> Monster Generator <ArrowRight className="ml-auto h-4 w-4 group-hover:translate-x-1 transition-transform" /></Button></Link>
          <Link href={`/projects/${projectId}/sirr-implementor`} passHref legacyBehavior><Button variant="outline" className="w-full group text-sm"><Zap className="mr-2 h-4 w-4"/> S.I.R.R. Implementor <ArrowRight className="ml-auto h-4 w-4 group-hover:translate-x-1 transition-transform" /></Button></Link>
          <Link href={`/projects/${projectId}/clue-web`} passHref legacyBehavior><Button variant="outline" className="w-full group text-sm"><Network className="mr-2 h-4 w-4"/> Clue Web <ArrowRight className="ml-auto h-4 w-4 group-hover:translate-x-1 transition-transform" /></Button></Link>
          <Link href={`/projects/${projectId}/treasure-generator`} passHref legacyBehavior><Button variant="outline" className="w-full group text-sm"><Gift className="mr-2 h-4 w-4"/> Treasure Generator <ArrowRight className="ml-auto h-4 w-4 group-hover:translate-x-1 transition-transform" /></Button></Link>
          <Link href={`/projects/${projectId}/summary`} passHref legacyBehavior><Button variant="outline" className="w-full group text-sm"><SummaryIcon className="mr-2 h-4 w-4"/> Project Summary <ArrowRight className="ml-auto h-4 w-4 group-hover:translate-x-1 transition-transform" /></Button></Link>
        </CardContent>
      </Card>
    </div>
  );
}

    
