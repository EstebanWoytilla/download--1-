
'use client';

import { useState, useEffect, useCallback } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { z as zod } from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormDescription, FormField, FormItem, FormMessage } from '@/components/ui/form'; 
import { FormLabel } from '@/components/ui/form'; 
import { Label } from '@/components/ui/label'; 
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { generateMonsterConcept, type GenerateMonsterConceptOutput, type GenerateMonsterConceptInput } from '@/ai/flows/generate-monster-concept';
import { generateMonsterFieldSuggestion, type GenerateMonsterFieldSuggestionInput } from '@/ai/flows/generate-monster-field-suggestion';
import { GenerateMonsterConceptInputSchema } from '@/ai/schemas/monster-generator-types';
import type { GenerateQuestOutput } from '@/ai/flows/generate-quest';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import Image from 'next/image';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skull, Sparkles, Trash2, LayoutDashboard, ScrollText, Zap, Network, ClipboardList, Users, Gift, PlusCircle, RotateCcw, ArrowRight, ShieldCheck, HeartPulse, Swords, Bone, Crosshair, Scaling, AlignHorizontalJustifyCenter, ShieldQuestion, BookOpen, LanguagesIcon, ShieldBan, ShieldOff, ShieldHalf, Eye, Dice5, WandSparkles, Brain, ChevronDown, Cpu, Server, Layers } from 'lucide-react';
import { useParams } from 'next/navigation';
import { ScrollArea } from '@/components/ui/scroll-area';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import Link from 'next/link';
import { Separator } from '@/components/ui/separator';
import { PrintButton } from '@/components/shared/PrintButton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { monsterTemplates, type MonsterTemplateTrait, type MonsterTemplatePower as LibMonsterTemplatePower } from '@/lib/monster-templates';
import { commonMonsterPowers, type CommonMonsterPower } from '@/lib/common-monster-powers';
import { themedMonsterPowers, themedPowerCategories, type ThemedMonsterPower } from '@/lib/themed-monster-powers';
import { crBenchmarks } from '../../../../lib/cr-benchmarks';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import type { ModelConfiguration, ModelConnection, GeneratorPreferences, GeneratorSpecificPreferences, GeneratorId } from '@/app/ai-settings/page';


type MonsterFormValues = zod.infer<typeof GenerateMonsterConceptInputSchema>;

interface Project {
  id: string;
  name: string;
  createdAt: string;
}

interface BasePowerOrTrait {
  name: string;
  originalDescription: string; 
  calculatedDescription?: string; 
  editedDescription?: string; 
}

interface SelectablePower extends BasePowerOrTrait {
  id: string;
  selected: boolean;
}

interface SelectableThemedPower extends SelectablePower {
  theme: string;
}


interface StoredMonsterData {
  id: string;
  name: string;
  description: string;
  keyTraits: string[]; 
  suggestedAC?: string;
  suggestedHP?: string;
  suggestedAttackBonus?: string;
  suggestedDamagePerRound?: string;
  suggestedSaveDC?: string;
  generationInput: MonsterFormValues; 
  editableAC?: string;
  editableHP?: string;
  editableAttackBonus?: string;
  editableDamagePerRound?: string;
  editableSaveDC?: string;
  senses?: string[];
  languages?: string[];
  damageVulnerabilities?: string[];
  damageResistances?: string[];
  damageImmunities?: string[];
  conditionImmunities?: string[];
  appliedTraits?: Array<Omit<BasePowerOrTrait, 'calculatedDescription'>>; 
  templateSpecificPowers?: Array<Omit<SelectablePower, 'calculatedDescription'>>; 
  selectedCommonPowers?: Array<Omit<BasePowerOrTrait, 'calculatedDescription'> & {id: string}>;
  selectedThemedPowers?: Array<Omit<SelectableThemedPower, 'calculatedDescription' | 'selected' > & {id: string; theme: string; selected: boolean}>;

}


export interface DisplayMonsterConceptOutput extends StoredMonsterData {
  imageDataUri?: string; 
  appliedTraits?: Array<BasePowerOrTrait>;
  templateSpecificPowers?: Array<SelectablePower>;
  selectedCommonPowers?: Array<BasePowerOrTrait & {id: string}>;
  selectedThemedPowers?: Array<SelectableThemedPower>;
}


const coreConceptOptions = [
  "A beast of pure shadow", "An animated suit of armor", "A plant creature that mimics other flora",
  "A tiny, mischievous spirit", "A construct made of discarded clockwork", "A desert-roaming sand horror"
];
const monsterRoleOptions = [
  "Ambusher", "Artillery", "Brute", "Controller", "Defender", "Leader", "Skirmisher", "Lurker", "Solo Boss", "Minion Swarm"
];
const primaryEnvironmentOptions = [
  "Ancient Ruins", "Dense Forest", "Dark Cave System", "Swampy Marsh", "Frozen Tundra",
  "Urban Sewers", "Volcanic Caldera", "Ethereal Plane", "Sunken Shipwreck", "Haunted Mansion"
];
const visualStyleOptions = [
  "Dark Fantasy Sketch", "Grim Realistic", "Cartoonish & Quirky", "Glowing Magical Aura",
  "Cosmic Horror", "Steampunk Mechanical", "Bio-luminescent", "Crystalline Structure", "Watercolor Abstract"
];
const challengeRatingOptions = [
  "0", "1/8", "1/4", "1/2", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10",
  "11", "12", "13", "14", "15", "16", "17", "18", "19", "20", "21", "22", "23", "24", "30"
];
const sizeOptions = ["Tiny", "Small", "Medium", "Large", "Huge", "Gargantuan"];
const creatureTypeOptions = Object.keys(monsterTemplates);
const alignmentOptions = [
  "Lawful Good", "Neutral Good", "Chaotic Good",
  "Lawful Neutral", "True Neutral", "Chaotic Neutral",
  "Lawful Evil", "Neutral Evil", "Chaotic Evil",
  "Unaligned", "Any Alignment", "Any Non-Good Alignment", "Any Non-Lawful Alignment", "Any Non-Chaotic Alignment"
];

const parseCR = (crString: string | undefined): number => {
  if (!crString) return 0;
  if (crString.includes('/')) {
    const parts = crString.split('/');
    const num = parseFloat(parts[0]);
    const den = parseFloat(parts[1]);
    if (isNaN(num) || isNaN(den) || den === 0) return 0;
    return num / den;
  }
  const parsed = parseFloat(crString);
  return isNaN(parsed) ? 0 : parsed;
};

const calculateCRPlaceholders = (description: string, crString: string | undefined): string => {
  if (!description || !crString) return description;
  const cr = parseCR(crString);
  if (isNaN(cr)) return description;

  let result = description;
  result = result.replace(/\{\{DC_(\d+)_PLUS_CR_HALF\}\}/g, (_, p1) => (parseInt(p1) + Math.max(0, Math.floor(cr / 2))).toString());
  result = result.replace(/\{\{DC_(\d+)_PLUS_CR_FULL\}\}/g, (_, p1) => (parseInt(p1) + Math.max(0, Math.floor(cr))).toString());
  result = result.replace(/\{\{DMG_CR_(\d+)_MULTI\}\}/g, (_, p1) => Math.max(1, Math.floor(cr * parseInt(p1))).toString());
  result = result.replace(/\{\{DMG_CR_HALF_MULTI\}\}/g, () => Math.max(1, Math.floor(cr * 0.5)).toString());
  result = result.replace(/\{\{DMG_(\d+)_PLUS_CR_MULTI_(\d+)\}\}/g, (_, p1, p2) => (parseInt(p1) + Math.max(0, Math.floor(cr * parseInt(p2)))).toString());
  result = result.replace(/\{\{HP_CR_(\d+)_MULTI\}\}/g, (_, p1) => Math.max(1, Math.floor(cr * parseInt(p1))).toString());
  result = result.replace(/\{\{TEMP_HP_(\d+)_PLUS_CR_HALF\}\}/g, (_, p1) => (parseInt(p1) + Math.max(0, Math.floor(cr / 2))).toString());
  result = result.replace(/\{\{CR_BONUS\}\}/g, () => Math.max(1, Math.floor(cr)).toString());
  result = result.replace(/\{\{CR_VALUE\}\}/g, () => cr.toString());
  return result;
};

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


export default function ProjectMonsterGeneratorPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [isSuggestingField, setIsSuggestingField] = useState<string | null>(null);

  const [currentMonsterDisplay, setCurrentMonsterDisplay] = useState<DisplayMonsterConceptOutput | null>(null);
  const [projectMonsters, setProjectMonsters] = useState<StoredMonsterData[]>([]);
  const [isConfirmSaveDialogOpen, setIsConfirmSaveDialogOpen] = useState(false);
  const { toast } = useToast();
  const params = useParams();
  const projectId = params.projectId as string;
  const [projectName, setProjectName] = useState<string>('');
  const [questSummary, setQuestSummary] = useState<string | undefined>(undefined);
  const [isClient, setIsClient] = useState(false);

  const [modelConfigurations, setModelConfigurations] = useState<ModelConfiguration[] | null>(null);
  const [userModelConnections, setUserModelConnections] = useState<ModelConnection[] | null>(null);
  const [generatorPreferences, setGeneratorPreferences] = useState<GeneratorPreferences | null>(null);
  const [effectiveConfigDisplay, setEffectiveConfigDisplay] = useState<{ name: string; icon?: JSX.Element; baseModelId?: string; }>({ name: "Loading...", icon: <LoadingSpinner size={16}/> });
  const [pageSelectedAiConfigId, setPageSelectedAiConfigId] = useState<string>('use-effective-default');


  const getLocalStorageKey = (id: string) => `questforge-monsters-${id}`;
  const getQuestKey = (id: string) => `questforge-quest-${id}`;

  const form = useForm<MonsterFormValues>({
    resolver: zodResolver(GenerateMonsterConceptInputSchema.omit({modelId: true})), // Omit modelId from form validation itself
    defaultValues: {
      monsterConcept: "A shadowy beast that hunts in pairs and can phase through walls.",
      monsterRole: "Stealthy ambusher / Pack hunter",
      primaryEnvironment: "Haunted ruins or dark forests",
      visualStyle: "Ethereal dark fantasy creature with glowing eyes",
      challengeRating: "5",
      size: "Medium",
      creatureType: "Monstrosity",
      alignment: "Neutral Evil",
    },
  });

  const recalculateAllDescriptionsForDisplay = useCallback((
    monsterData: DisplayMonsterConceptOutput | StoredMonsterData | null,
    crString: string | undefined
  ): DisplayMonsterConceptOutput | null => {
    if (!monsterData) return null;
    
    const fullMonsterDataForDisplay: DisplayMonsterConceptOutput = {
      ...monsterData,
      imageDataUri: (monsterData as DisplayMonsterConceptOutput).imageDataUri, 
      appliedTraits: monsterData.appliedTraits?.map(trait => ({
        ...trait,
        calculatedDescription: calculateCRPlaceholders(trait.originalDescription, crString),
      })) || [],
      templateSpecificPowers: monsterData.templateSpecificPowers?.map(power => ({
        ...power,
        calculatedDescription: calculateCRPlaceholders(power.originalDescription, crString),
      })) || [],
      selectedCommonPowers: monsterData.selectedCommonPowers?.map(power => ({
        ...power,
        calculatedDescription: calculateCRPlaceholders(power.originalDescription, crString),
      })) || [],
      selectedThemedPowers: monsterData.selectedThemedPowers?.map(power => ({
        ...power,
        calculatedDescription: calculateCRPlaceholders(power.originalDescription, crString),
      })) || [],
    };
    return fullMonsterDataForDisplay;
  }, []);

  useEffect(() => {
    setIsClient(true);
    if (projectId) {
      const storedProjects = localStorage.getItem('questforge-projects');
      if (storedProjects) {
        const projectsList: Project[] = JSON.parse(storedProjects);
        const currentProject = projectsList.find(p => p.id === projectId);
        if (currentProject) {
          setProjectName(currentProject.name);
          document.title = `Monster Generator - ${currentProject.name} | QuestForge AI`;
        } else {
          document.title = `Monster Generator | QuestForge AI`;
        }
      }
      const storedMonsters = localStorage.getItem(getLocalStorageKey(projectId));
      if (storedMonsters) {
        const parsedMonsters: StoredMonsterData[] = JSON.parse(storedMonsters);
        setProjectMonsters(parsedMonsters.map(m => recalculateAllDescriptionsForDisplay(m, m.generationInput.challengeRating) as StoredMonsterData)); 
      }

      const qKey = getQuestKey(projectId);
      const storedQuest = localStorage.getItem(qKey);
      if (storedQuest) {
        const parsedQuest: GenerateQuestOutput = JSON.parse(storedQuest);
        setQuestSummary(parsedQuest.summary);
      }
      
      const storedConfigs = localStorage.getItem('questforge-model-configurations');
      if (storedConfigs) setModelConfigurations(JSON.parse(storedConfigs)); else setModelConfigurations([]);
      
      const storedConnections = localStorage.getItem('questforge-model-connections');
      if (storedConnections) setUserModelConnections(JSON.parse(storedConnections)); else setUserModelConnections([]);
      
      const storedGeneratorPrefs = localStorage.getItem('questforge-generator-preferences');
      if (storedGeneratorPrefs) setGeneratorPreferences(JSON.parse(storedGeneratorPrefs)); else setGeneratorPreferences({ globalDefaultAiConfigId: 'use-genkit-default' });


    } else {
      document.title = `Monster Generator | QuestForge AI`;
    }
  }, [projectId, recalculateAllDescriptionsForDisplay]);

  useEffect(() => {
    if (isClient && projectId) {
      localStorage.setItem(getLocalStorageKey(projectId), JSON.stringify(projectMonsters));
    }
  }, [projectMonsters, isClient, projectId]);

   useEffect(() => {
    if (isClient && modelConfigurations !== null && userModelConnections !== null && generatorPreferences !== null) {
      const allConns = [
        staticConnectedProvider as ModelConnection, 
        ...(userModelConnections || [])
      ];
      setEffectiveConfigDisplay(getEffectiveAiConfigDisplay('MonsterGenerator', generatorPreferences, modelConfigurations, allConns));
    }
  }, [isClient, modelConfigurations, userModelConnections, generatorPreferences]);


  const watchedCRFromForm = form.watch('challengeRating');
  const watchedCreatureTypeFromForm = form.watch('creatureType');

  useEffect(() => {
    if (currentMonsterDisplay) {
      const crToUseForRecalc = watchedCRFromForm || currentMonsterDisplay.generationInput.challengeRating;
      const creatureTypeToUse = watchedCreatureTypeFromForm || currentMonsterDisplay.generationInput.creatureType;

      let needsRecalculation = false;
      if (currentMonsterDisplay.generationInput.challengeRating !== crToUseForRecalc && crToUseForRecalc) {
         needsRecalculation = true;
      }
      if (currentMonsterDisplay.generationInput.creatureType !== creatureTypeToUse && creatureTypeToUse) {
         needsRecalculation = true;
      }
      
      if (needsRecalculation) {
          setCurrentMonsterDisplay(prev => {
            if (!prev) return null;
            
            let updatedMonster = { ...prev, generationInput: { ...prev.generationInput, challengeRating: crToUseForRecalc, creatureType: creatureTypeToUse } };

            if (prev.generationInput.creatureType !== creatureTypeToUse && creatureTypeToUse) {
                const template = monsterTemplates[creatureTypeToUse as keyof typeof monsterTemplates];
                updatedMonster = {
                    ...updatedMonster,
                    senses: template?.senses || [],
                    languages: template?.languages || [],
                    damageVulnerabilities: template?.damageVulnerabilities || [],
                    damageResistances: template?.damageResistances || [],
                    damageImmunities: template?.damageImmunities || [],
                    conditionImmunities: template?.conditionImmunities || [],
                    appliedTraits: template?.baseTraits.map(t => ({
                        name: t.name,
                        originalDescription: t.description,
                    })) || [],
                    templateSpecificPowers: template?.specificPowers?.map(p => ({
                        id: p.id,
                        name: p.name,
                        originalDescription: p.description,
                        selected: false, 
                    })) || [],
                    
                    selectedThemedPowers: (prev.selectedThemedPowers || []).map(stp => ({...stp, selected: false})),
                };
            }
            return recalculateAllDescriptionsForDisplay(updatedMonster, crToUseForRecalc);
          });
      }
    }
  }, [watchedCRFromForm, watchedCreatureTypeFromForm, recalculateAllDescriptionsForDisplay, currentMonsterDisplay?.id ]);


  async function onSubmit(data: Omit<MonsterFormValues, 'modelId'>) { // Form doesn't include modelId
    setIsLoading(true);
    setCurrentMonsterDisplay(null);
    try {
      let modelIdToUse: string | undefined = undefined;
      if (pageSelectedAiConfigId !== 'use-effective-default' && modelConfigurations) {
        const selectedConfig = modelConfigurations.find(mc => mc.id === pageSelectedAiConfigId);
        modelIdToUse = selectedConfig?.baseModelId;
      } else if (effectiveConfigDisplay.baseModelId) {
        modelIdToUse = effectiveConfigDisplay.baseModelId;
      }
      
      const inputWithModelId: GenerateMonsterConceptInput = { ...data, modelId: modelIdToUse };
      const resultFromAI: GenerateMonsterConceptOutput = await generateMonsterConcept(inputWithModelId);

      const template = monsterTemplates[data.creatureType as keyof typeof monsterTemplates];

      const candidateMonster: DisplayMonsterConceptOutput = {
        ...resultFromAI,
        id: 'candidate',
        generationInput: inputWithModelId, // Store the full input including modelId if used
        editableAC: resultFromAI.suggestedAC,
        editableHP: resultFromAI.suggestedHP,
        editableAttackBonus: resultFromAI.suggestedAttackBonus,
        editableDamagePerRound: resultFromAI.suggestedDamagePerRound,
        editableSaveDC: resultFromAI.suggestedSaveDC,
        senses: template?.senses || [],
        languages: template?.languages || [],
        damageVulnerabilities: template?.damageVulnerabilities || [],
        damageResistances: template?.damageResistances || [],
        damageImmunities: template?.damageImmunities || [],
        conditionImmunities: template?.conditionImmunities || [],
        appliedTraits: template?.baseTraits.map(trait => ({
          name: trait.name,
          originalDescription: trait.description,
          calculatedDescription: calculateCRPlaceholders(trait.description, data.challengeRating),
        })) || [],
        templateSpecificPowers: template?.specificPowers?.map(power => ({
          id: power.id,
          name: power.name,
          originalDescription: power.description,
          calculatedDescription: calculateCRPlaceholders(power.description, data.challengeRating),
          selected: false,
        })) || [],
        selectedCommonPowers: [],
        selectedThemedPowers: [],
      };
      setCurrentMonsterDisplay(candidateMonster);

       toast({
        title: "Monster Candidate Generated!",
        description: "Review the monster concept and its stats. You can edit the stats before adding.",
      });
    } catch (error: any) {
      console.error("Error generating monster concept:", error);
      let description = "Could not generate monster concept. Please try again.";
      if (error.message && (error.message.includes("503") || error.message.includes("Service Unavailable") || error.message.includes("model is overloaded"))) {
        description = "The AI service is currently overloaded or unavailable. Please try again in a few moments.";
      }
      toast({
        title: "Error Generating Monster",
        description: description,
        variant: "destructive",
      });
    }
    setIsLoading(false);
  }

  const handleFieldSuggestion = async (fieldType: 'concept' | 'role' | 'environment' | 'visualStyle' | 'name') => {
    setIsSuggestingField(fieldType);
    const currentFormValues = form.getValues();
    const currentDisplay = currentMonsterDisplay; 
    try {
      const input: GenerateMonsterFieldSuggestionInput = {
        fieldType,
        questSummary: questSummary,
        existingMonsterDetails: {
          monsterConcept: currentFormValues.monsterConcept,
          monsterRole: currentFormValues.monsterRole,
          primaryEnvironment: currentFormValues.primaryEnvironment,
          visualStyle: currentFormValues.visualStyle,
          description: fieldType === 'name' ? currentDisplay?.description : undefined,
          size: fieldType === 'name' ? currentDisplay?.size : currentFormValues.size,
          creatureType: fieldType === 'name' ? currentDisplay?.creatureType : currentFormValues.creatureType,
          alignment: fieldType === 'name' ? currentDisplay?.alignment : currentFormValues.alignment,
          challengeRating: fieldType === 'name' && currentDisplay ? currentDisplay.generationInput.challengeRating : currentFormValues.challengeRating,
          keyTraits: fieldType === 'name' ? currentDisplay?.keyTraits : undefined,
        }
      };
      const result = await generateMonsterFieldSuggestion(input);

      if (fieldType === 'concept') form.setValue('monsterConcept', result.suggestion);
      else if (fieldType === 'role') form.setValue('monsterRole', result.suggestion);
      else if (fieldType === 'environment') form.setValue('primaryEnvironment', result.suggestion);
      else if (fieldType === 'visualStyle') form.setValue('visualStyle', result.suggestion);
      else if (fieldType === 'name' && currentMonsterDisplay) {
        setCurrentMonsterDisplay(prev => prev ? {...prev, name: result.suggestion} : null);
      }
      toast({ title: `AI Suggestion for ${fieldType}`, description: result.suggestion });
    } catch (error) {
      console.error(`Error suggesting ${fieldType}:`, error);
      toast({ title: "AI Suggestion Error", description: `Could not get suggestion for ${fieldType}.`, variant: "destructive" });
    }
    setIsSuggestingField(null);
  };

 const confirmAndAddMonster = () => {
    if (currentMonsterDisplay) {
      const {
        imageDataUri, 
        appliedTraits: displayAppliedTraits,
        templateSpecificPowers: displayTemplateSpecificPowers,
        selectedCommonPowers: displaySelectedCommonPowers,
        selectedThemedPowers: displaySelectedThemedPowers,
        ...dataToStoreBase
      } = currentMonsterDisplay;

      const monsterToStore: StoredMonsterData = {
        ...dataToStoreBase,
        id: currentMonsterDisplay.id === 'candidate' ? Date.now().toString() : currentMonsterDisplay.id,
        generationInput: currentMonsterDisplay.generationInput, // This now includes modelId if it was used
        appliedTraits: displayAppliedTraits?.map(t => ({ name: t.name, originalDescription: t.originalDescription, editedDescription: t.editedDescription })),
        templateSpecificPowers: displayTemplateSpecificPowers?.map(p => ({ id: p.id, name: p.name, originalDescription: p.originalDescription, selected: p.selected, editedDescription: p.editedDescription })),
        selectedCommonPowers: displaySelectedCommonPowers?.map(p => ({id: p.id, name: p.name, originalDescription: p.originalDescription, editedDescription: p.editedDescription})),
        selectedThemedPowers: displaySelectedThemedPowers?.map(p => ({ id: p.id, name: p.name, originalDescription: p.originalDescription, theme: p.theme, selected: p.selected, editedDescription: p.editedDescription })),
      };

      setProjectMonsters(prevMonsters => {
        const existingIndex = prevMonsters.findIndex(m => m.id === monsterToStore.id);
        if (existingIndex > -1) {
          const updatedMonsters = [...prevMonsters];
          updatedMonsters[existingIndex] = monsterToStore;
          return updatedMonsters;
        }
        return [monsterToStore, ...prevMonsters];
      });
      
      selectMonsterToDisplay(monsterToStore.id, monsterToStore); 

      toast({
        title: currentMonsterDisplay.id === 'candidate' ? "Monster Saved!" : "Monster Updated!",
        description: `"${monsterToStore.name}" has been saved to your project monsters.`,
      });
    }
    setIsConfirmSaveDialogOpen(false);
  };

  const handleAddToProject = () => {
    setIsConfirmSaveDialogOpen(true);
  };


  const handleStatChange = (
    statName: keyof Pick<DisplayMonsterConceptOutput, 'editableAC' | 'editableHP' | 'editableAttackBonus' | 'editableDamagePerRound' | 'editableSaveDC' | 'name'>,
    value: string
  ) => {
    if (currentMonsterDisplay) {
      setCurrentMonsterDisplay(prev => prev ? { ...prev, [statName]: value } : null);
    }
  };

  const handleTraitOrPowerDescriptionChange = (
    identifier: string, 
    newDescription: string,
    type: 'appliedTrait' | 'templateSpecificPower' | 'selectedCommonPower' | 'selectedThemedPower'
  ) => {
    setCurrentMonsterDisplay(prev => {
      if (!prev) return null;
      const updatedMonster = { ...prev };
      if (type === 'appliedTrait' && updatedMonster.appliedTraits) {
        updatedMonster.appliedTraits = updatedMonster.appliedTraits.map(trait =>
          trait.name === identifier ? { ...trait, editedDescription: newDescription } : trait
        );
      } else if (type === 'templateSpecificPower' && updatedMonster.templateSpecificPowers) {
         updatedMonster.templateSpecificPowers = updatedMonster.templateSpecificPowers.map(power =>
          power.id === identifier ? { ...power, editedDescription: newDescription } : power
        );
      } else if (type === 'selectedCommonPower' && updatedMonster.selectedCommonPowers) {
        updatedMonster.selectedCommonPowers = updatedMonster.selectedCommonPowers.map(power =>
          power.id === identifier ? { ...power, editedDescription: newDescription } : power
        );
      } else if (type === 'selectedThemedPower' && updatedMonster.selectedThemedPowers) {
        updatedMonster.selectedThemedPowers = updatedMonster.selectedThemedPowers.map(power =>
          power.id === identifier ? { ...power, editedDescription: newDescription } : power
        );
      }
      return updatedMonster;
    });
  };

  const handleResetTraitOrPowerDescription = (
    identifier: string, 
    type: 'appliedTrait' | 'templateSpecificPower' | 'selectedCommonPower' | 'selectedThemedPower'
  ) => {
     setCurrentMonsterDisplay(prev => {
      if (!prev) return null;
      const updatedMonster = { ...prev };
      if (type === 'appliedTrait' && updatedMonster.appliedTraits) {
        updatedMonster.appliedTraits = updatedMonster.appliedTraits.map(trait =>
          trait.name === identifier ? { ...trait, editedDescription: undefined } : trait 
        );
      } else if (type === 'templateSpecificPower' && updatedMonster.templateSpecificPowers) {
         updatedMonster.templateSpecificPowers = updatedMonster.templateSpecificPowers.map(power =>
          power.id === identifier ? { ...power, editedDescription: undefined } : power
        );
      } else if (type === 'selectedCommonPower' && updatedMonster.selectedCommonPowers) {
        updatedMonster.selectedCommonPowers = updatedMonster.selectedCommonPowers.map(power =>
          power.id === identifier ? { ...power, editedDescription: undefined } : power
        );
      } else if (type === 'selectedThemedPower' && updatedMonster.selectedThemedPowers) {
        updatedMonster.selectedThemedPowers = updatedMonster.selectedThemedPowers.map(power =>
          power.id === identifier ? { ...power, editedDescription: undefined } : power
        );
      }
      return updatedMonster;
    });
  };

  const handleToggleTemplatePower = (powerId: string) => {
    setCurrentMonsterDisplay(prev => {
      if (!prev || !prev.templateSpecificPowers) return prev;
      const updatedPowers = prev.templateSpecificPowers.map(power =>
        power.id === powerId ? { ...power, selected: !power.selected } : power
      );
      return { ...prev, templateSpecificPowers: updatedPowers };
    });
  };

  const handleToggleCommonPower = (powerId: string) => {
    setCurrentMonsterDisplay(prev => {
      if (!prev) return prev;
      const existingPower = prev.selectedCommonPowers?.find(p => p.id === powerId);
      let newSelectedCommonPowers;

      if (existingPower) {
        newSelectedCommonPowers = prev.selectedCommonPowers?.filter(p => p.id !== powerId);
      } else {
        const powerToAdd = commonMonsterPowers.find(p => p.id === powerId);
        if (powerToAdd) {
          newSelectedCommonPowers = [
            ...(prev.selectedCommonPowers || []),
            {
              id: powerToAdd.id,
              name: powerToAdd.name,
              originalDescription: powerToAdd.description,
              calculatedDescription: calculateCRPlaceholders(powerToAdd.description, prev.generationInput.challengeRating),
            }
          ];
        } else {
          newSelectedCommonPowers = prev.selectedCommonPowers;
        }
      }
      return { ...prev, selectedCommonPowers: newSelectedCommonPowers };
    });
  };

 const handleToggleThemedPower = (powerId: string) => {
    setCurrentMonsterDisplay(prev => {
      if (!prev) return prev;
      const existingPower = prev.selectedThemedPowers?.find(p => p.id === powerId);
      let newSelectedThemedPowers;

      if (existingPower) {
        newSelectedThemedPowers = prev.selectedThemedPowers?.filter(p => p.id !== powerId);
      } else {
        const powerToAdd = themedMonsterPowers.find(p => p.id === powerId);
        if (powerToAdd) {
          newSelectedThemedPowers = [
            ...(prev.selectedThemedPowers || []),
            {
              id: powerToAdd.id,
              name: powerToAdd.name,
              originalDescription: powerToAdd.description,
              theme: powerToAdd.theme,
              calculatedDescription: calculateCRPlaceholders(powerToAdd.description, prev.generationInput.challengeRating),
              selected: true, 
            }
          ];
        } else {
          newSelectedThemedPowers = prev.selectedThemedPowers;
        }
      }
      return { ...prev, selectedThemedPowers: newSelectedThemedPowers };
    });
  };


  const handleRetryGeneration = () => {
    if (currentMonsterDisplay?.generationInput) {
      onSubmit(currentMonsterDisplay.generationInput);
    } else {
      onSubmit(form.getValues());
    }
  };

  const selectMonsterToDisplay = (monsterId: string, monsterData?: StoredMonsterData) => {
    const monsterFromState = monsterData || projectMonsters.find(m => m.id === monsterId);
    if (monsterFromState) {
      const displayData = recalculateAllDescriptionsForDisplay(monsterFromState, monsterFromState.generationInput.challengeRating);
      setCurrentMonsterDisplay(displayData ? {...displayData, imageDataUri: undefined } : null); 
      form.reset(monsterFromState.generationInput || form.formState.defaultValues as MonsterFormValues);
    } else {
        setCurrentMonsterDisplay(null);
    }
  };


  const deleteMonster = (monsterIdToDelete: string) => {
    setProjectMonsters(prevMonsters => prevMonsters.filter(m => m.id !== monsterIdToDelete));
    if (currentMonsterDisplay?.id === monsterIdToDelete) {
      setCurrentMonsterDisplay(null);
      form.reset(form.formState.defaultValues as MonsterFormValues || {
        monsterConcept: "A shadowy beast that hunts in pairs and can phase through walls.",
        monsterRole: "Stealthy ambusher / Pack hunter",
        primaryEnvironment: "Haunted ruins or dark forests",
        visualStyle: "Ethereal dark fantasy creature with glowing eyes",
        challengeRating: "5",
        size: "Medium",
        creatureType: "Monstrosity",
        alignment: "Neutral Evil",
      });
    }
    toast({
      title: "Monster Deleted",
      description: "The monster concept has been removed from this project.",
      variant: "destructive"
    });
  };


  if (!isClient) {
    return (
      <div className="flex justify-center items-center h-full">
        <Skull className="h-16 w-16 animate-pulse text-primary" />
      </div>
    );
  }

  const isCandidate = currentMonsterDisplay?.id === 'candidate';
  const monsterToDisplayDetails = currentMonsterDisplay;
  const currentCRForBenchmarks = monsterToDisplayDetails?.generationInput.challengeRating;
  const benchmarkStats = currentCRForBenchmarks ? crBenchmarks[currentCRForBenchmarks as keyof typeof crBenchmarks] : null;
  const allAvailableConnections = userModelConnections ? [staticConnectedProvider as ModelConnection, ...userModelConnections] : [staticConnectedProvider as ModelConnection];


  return (
    <div className="container mx-auto py-8 space-y-8">
      <Card className="shadow-xl">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <Skull className="h-8 w-8 text-primary" />
              <div>
                <CardTitle className="text-3xl">AI Monster Concept Generator</CardTitle>
                {projectName && <CardDescription className="text-lg">For Project: {projectName}</CardDescription>}
              </div>
            </div>
            <Link href={`/projects/${projectId}/dashboard`} passHref legacyBehavior>
                <Button variant="outline" size="sm" className="group shrink-0">
                    <LayoutDashboard className="mr-2 h-4 w-4"/> Back to Project Dashboard
                </Button>
            </Link>
          </div>
          <CardDescription className="pt-2">
            Define core concept, role, environment, visual style, CR, size, type, and alignment. Use options, AI suggestions, or type manually. Apply templates and common powers.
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
                      toast({ title: "AI Config Selected", description: `Using "${selectedConfig?.customName || value}" for the next generation on this page.`});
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
                      <div className="p-2 text-xs text-center text-muted-foreground">No custom configurations found.</div>
                    )}
                  </SelectContent>
                </Select>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Select an AI configuration for the next generation on this page. This selection is temporary and will be used by the AI flow.
              </p>
            </CardContent>
          </Card>
        </CardContent>
      </Card>

      <AlertDialog open={isConfirmSaveDialogOpen} onOpenChange={setIsConfirmSaveDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Review Monster Before Saving</AlertDialogTitle>
            <AlertDialogDescription>
              You've selected various powers and traits. These might affect the monster's actual Challenge Rating.
              The current CR of "{currentMonsterDisplay?.generationInput.challengeRating}" is based on its baseline stat suggestions.
              You may want to manually adjust the CR or stats further to reflect the impact of all abilities before saving.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setIsConfirmSaveDialogOpen(false)}>Cancel (Continue Editing)</AlertDialogCancel>
            <AlertDialogAction onClick={confirmAndAddMonster}>Save Monster Anyway</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>


      <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
        <div className="md:col-span-2 space-y-8">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">Monster Parameters</CardTitle>
              <CardDescription>Describe the kind of monster you envision.</CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <FormField
                    control={form.control}
                    name="monsterConcept"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Core Concept</FormLabel>
                        <div className="flex items-center gap-2">
                          <FormControl className="flex-grow">
                            <Textarea placeholder="e.g., A giant spider made of living shadow" {...field} className="min-h-[80px]" />
                          </FormControl>
                          <Button type="button" size="icon" variant="outline" onClick={() => handleFieldSuggestion('concept')} disabled={!!isSuggestingField} title="AI Suggest Concept">
                            {isSuggestingField === 'concept' ? <LoadingSpinner size={16}/> : <Sparkles className="h-4 w-4"/>}
                          </Button>
                        </div>
                        <Select onValueChange={(value) => field.onChange(value)} value={coreConceptOptions.includes(field.value) ? field.value : undefined} >
                          <SelectTrigger><SelectValue placeholder="Or select a predefined concept..." /></SelectTrigger>
                          <SelectContent><ScrollArea className="h-[150px]">
                            {coreConceptOptions.map(opt => <SelectItem key={opt} value={opt}>{opt}</SelectItem>)}
                          </ScrollArea></SelectContent>
                        </Select>
                        <FormDescription>The central idea or defining feature of your monster.</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="size"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Size</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger><SelectValue placeholder="Select size" /></SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {sizeOptions.map(opt => <SelectItem key={opt} value={opt}>{opt}</SelectItem>)}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="creatureType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Creature Type</FormLabel>
                        <Select
                            onValueChange={(value) => {
                                field.onChange(value);
                            }}
                            value={field.value}
                        >
                          <FormControl>
                            <SelectTrigger><SelectValue placeholder="Select creature type" /></SelectTrigger>
                          </FormControl>
                          <SelectContent><ScrollArea className="h-[200px]">
                            {creatureTypeOptions.map(opt => <SelectItem key={opt} value={opt}>{opt}</SelectItem>)}
                          </ScrollArea></SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="alignment"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Alignment</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger><SelectValue placeholder="Select alignment" /></SelectTrigger>
                          </FormControl>
                          <SelectContent><ScrollArea className="h-[200px]">
                            {alignmentOptions.map(opt => <SelectItem key={opt} value={opt}>{opt}</SelectItem>)}
                          </ScrollArea></SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="monsterRole"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Monster Role</FormLabel>
                        <div className="flex items-center gap-2">
                          <FormControl className="flex-grow">
                            <Input placeholder="e.g., Ambusher, Heavy hitter" {...field} />
                          </FormControl>
                           <Button type="button" size="icon" variant="outline" onClick={() => handleFieldSuggestion('role')} disabled={!!isSuggestingField} title="AI Suggest Role">
                            {isSuggestingField === 'role' ? <LoadingSpinner size={16}/> : <Sparkles className="h-4 w-4"/>}
                          </Button>
                        </div>
                        <Select onValueChange={(value) => field.onChange(value)} value={monsterRoleOptions.includes(field.value) ? field.value : undefined}>
                           <SelectTrigger><SelectValue placeholder="Or select a predefined role..." /></SelectTrigger>
                           <SelectContent><ScrollArea className="h-[150px]">
                            {monsterRoleOptions.map(opt => <SelectItem key={opt} value={opt}>{opt}</SelectItem>)}
                           </ScrollArea></SelectContent>
                        </Select>
                        <FormDescription>What kind of role should this monster fulfill?</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="primaryEnvironment"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Primary Environment</FormLabel>
                         <div className="flex items-center gap-2">
                          <FormControl className="flex-grow">
                            <Input placeholder="e.g., Ancient ruins, Dense jungle" {...field} />
                          </FormControl>
                           <Button type="button" size="icon" variant="outline" onClick={() => handleFieldSuggestion('environment')} disabled={!!isSuggestingField} title="AI Suggest Environment">
                            {isSuggestingField === 'environment' ? <LoadingSpinner size={16}/> : <Sparkles className="h-4 w-4"/>}
                          </Button>
                        </div>
                        <Select onValueChange={(value) => field.onChange(value)} value={primaryEnvironmentOptions.includes(field.value) ? field.value : undefined}>
                          <SelectTrigger><SelectValue placeholder="Or select a predefined environment..." /></SelectTrigger>
                          <SelectContent><ScrollArea className="h-[150px]">
                            {primaryEnvironmentOptions.map(opt => <SelectItem key={opt} value={opt}>{opt}</SelectItem>)}
                          </ScrollArea></SelectContent>
                        </Select>
                        <FormDescription>Where is this monster typically encountered?</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                   <FormField
                    control={form.control}
                    name="visualStyle"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Visual Style for Image</FormLabel>
                         <div className="flex items-center gap-2">
                          <FormControl className="flex-grow">
                            <Input placeholder="e.g., Dark fantasy sketch, Vibrant cartoon" {...field} />
                          </FormControl>
                          <Button type="button" size="icon" variant="outline" onClick={() => handleFieldSuggestion('visualStyle')} disabled={!!isSuggestingField} title="AI Suggest Visual Style">
                            {isSuggestingField === 'visualStyle' ? <LoadingSpinner size={16}/> : <Sparkles className="h-4 w-4"/>}
                          </Button>
                        </div>
                        <Select onValueChange={(value) => field.onChange(value)} value={visualStyleOptions.includes(field.value) ? field.value : undefined}>
                           <SelectTrigger><SelectValue placeholder="Or select a predefined style..." /></SelectTrigger>
                           <SelectContent><ScrollArea className="h-[150px]">
                            {visualStyleOptions.map(opt => <SelectItem key={opt} value={opt}>{opt}</SelectItem>)}
                           </ScrollArea></SelectContent>
                        </Select>
                        <FormDescription>Describe the artistic style for the generated image.</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="challengeRating"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Challenge Rating (CR)</FormLabel>
                        <Select
                            onValueChange={(value) => {
                                field.onChange(value);
                            }}
                            value={field.value}
                        >
                          <FormControl>
                            <SelectTrigger><SelectValue placeholder="Select CR" /></SelectTrigger>
                          </FormControl>
                          <SelectContent><ScrollArea className="h-[200px]">
                            {challengeRatingOptions.map(cr => <SelectItem key={cr} value={cr}>{cr}</SelectItem>)}
                          </ScrollArea></SelectContent>
                        </Select>
                        <FormDescription>Desired CR for baseline stat suggestions.</FormDescription>
                        <p className="text-xs text-muted-foreground mt-1">Note: Adding/removing potent abilities may alter the monster's effective CR. Consider manual CR adjustment.</p>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="submit" disabled={isLoading || !!isSuggestingField} className="w-full">
                    {isLoading ? <LoadingSpinner /> : <><Sparkles className="mr-2 h-4 w-4" /> Generate Monster Candidate</>}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>

          {projectMonsters.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Project Monsters ({projectMonsters.length})</CardTitle>
                <CardDescription>Monsters created for "{projectName}". Click to view.</CardDescription>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[200px] pr-3">
                  <div className="space-y-2">
                    {projectMonsters.map(monster => (
                      <div
                        key={monster.id}
                        className={`flex items-center justify-between p-2 border rounded-md hover:bg-muted/50 cursor-pointer ${monsterToDisplayDetails?.id === monster.id && !isCandidate ? 'bg-accent/20 border-accent' : ''}`}
                        onClick={() => selectMonsterToDisplay(monster.id)}
                      >
                        <span className="text-sm truncate pr-2">{monster.name} (CR {monster.generationInput?.challengeRating || 'N/A'})</span>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10 shrink-0" onClick={(e) => e.stopPropagation()} title={`Delete ${monster.name}`}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete Monster?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This will permanently delete "{monster.name}" from your project. This action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => deleteMonster(monster.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          )}
        </div>

        <Card className="md:col-span-3 sticky top-8 max-h-[calc(100vh-4rem)] flex flex-col">
          <CardHeader>
            <CardTitle className="text-2xl">Monster Display</CardTitle>
            <CardDescription>
              {isCandidate ? "Newly generated monster candidate. Edit stats and add to list or retry." :
                monsterToDisplayDetails ? "Viewing saved monster. Parameters loaded in form. Stats and traits are editable." :
                "Your generated or selected monster concept will appear here."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 flex-grow overflow-y-auto">
            {isLoading && (
              <div className="flex flex-col items-center justify-center h-64">
                <LoadingSpinner size={48} />
                <p className="mt-4 text-muted-foreground">Summoning your creature...</p>
              </div>
            )}
            {!isLoading && !monsterToDisplayDetails && (
              <Alert>
                <Skull className="h-4 w-4" />
                <AlertTitle>Ready to Forge a Foe?</AlertTitle>
                <AlertDescription>
                  Fill out the monster parameters and click "Generate Monster Candidate", or select an existing monster from the list.
                </AlertDescription>
              </Alert>
            )}
            {!isLoading && monsterToDisplayDetails && (
              <ScrollArea className="h-full pr-2">
                <div className="space-y-6 readable-content prose prose-sm prose-invert max-w-none">
                  {monsterToDisplayDetails.imageDataUri ? (
                    <div className="mb-6 aspect-square relative w-full max-w-md mx-auto rounded-lg overflow-hidden shadow-lg border border-accent">
                      <Image
                        src={monsterToDisplayDetails.imageDataUri}
                        alt={`Image of ${monsterToDisplayDetails.name}`}
                        fill
                        style={{ objectFit: 'cover' }}
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        data-ai-hint="monster creature"
                      />
                    </div>
                  ) : (
                    <div className="mb-6 aspect-square relative w-full max-w-md mx-auto rounded-lg overflow-hidden shadow-lg border border-muted bg-muted/30 flex items-center justify-center">
                        <Skull className="h-24 w-24 text-muted-foreground" />
                        <p className="absolute bottom-2 text-xs text-muted-foreground">No image stored for saved monster</p>
                    </div>
                  )}
                  <div>
                    <div className="flex items-start gap-2 mb-1">
                        <Input
                            id="monsterName"
                            value={monsterToDisplayDetails.name}
                            onChange={(e) => handleStatChange('name', e.target.value)}
                            className="text-2xl font-bold h-auto p-0 border-0 focus-visible:ring-0 focus-visible:ring-offset-0 bg-transparent flex-grow"
                            aria-label="Monster Name"
                        />
                        <Button type="button" size="icon" variant="ghost" onClick={() => handleFieldSuggestion('name')} disabled={!!isSuggestingField || !currentMonsterDisplay} title="AI Suggest Name">
                            {isSuggestingField === 'name' ? <LoadingSpinner size={16}/> : <Sparkles className="h-4 w-4"/>}
                        </Button>
                    </div>

                     <p className="text-xs text-muted-foreground italic mb-2">
                      {monsterToDisplayDetails.size} {monsterToDisplayDetails.creatureType?.toLowerCase()}, {monsterToDisplayDetails.alignment?.toLowerCase()}
                    </p>
                    <p className="whitespace-pre-wrap text-sm">{monsterToDisplayDetails.description}</p>
                  </div>

                   <div className="space-y-1 text-xs border p-2 rounded-md bg-card">
                     <h4 className="font-semibold text-sm mb-1">Identity Details</h4>
                    {monsterToDisplayDetails.senses && monsterToDisplayDetails.senses.length > 0 && (
                        <div><strong className="flex items-center gap-1"><Eye className="h-3 w-3"/>Senses:</strong> <span>{monsterToDisplayDetails.senses.join(', ')}</span></div>
                    )}
                    {monsterToDisplayDetails.languages && monsterToDisplayDetails.languages.length > 0 && (
                        <div><strong className="flex items-center gap-1"><LanguagesIcon className="h-3 w-3"/>Languages:</strong> <span>{monsterToDisplayDetails.languages.join(', ')}</span></div>
                    )}
                    {monsterToDisplayDetails.damageVulnerabilities && monsterToDisplayDetails.damageVulnerabilities.length > 0 && (
                        <div><strong className="flex items-center gap-1"><ShieldHalf className="h-3 w-3 text-red-400"/>Vulnerabilities:</strong> <span>{monsterToDisplayDetails.damageVulnerabilities.join(', ')}</span></div>
                    )}
                    {monsterToDisplayDetails.damageResistances && monsterToDisplayDetails.damageResistances.length > 0 && (
                        <div><strong className="flex items-center gap-1"><ShieldHalf className="h-3 w-3 text-green-400"/>Resistances:</strong> <span>{monsterToDisplayDetails.damageResistances.join(', ')}</span></div>
                    )}
                    {monsterToDisplayDetails.damageImmunities && monsterToDisplayDetails.damageImmunities.length > 0 && (
                        <div><strong className="flex items-center gap-1"><ShieldBan className="h-3 w-3"/>Damage Immunities:</strong> <span>{monsterToDisplayDetails.damageImmunities.join(', ')}</span></div>
                    )}
                    {monsterToDisplayDetails.conditionImmunities && monsterToDisplayDetails.conditionImmunities.length > 0 && (
                        <div><strong className="flex items-center gap-1"><ShieldOff className="h-3 w-3"/>Condition Immunities:</strong> <span>{monsterToDisplayDetails.conditionImmunities.join(', ')}</span></div>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm p-3 border rounded-md bg-card mt-3">
                    <h4 className="text-md font-semibold col-span-2">Baseline Stats (For CR {monsterToDisplayDetails.generationInput.challengeRating}):</h4>
                    {[
                        {label: "Armor Class", icon: ShieldCheck, field: "editableAC", color: "text-sky-400", placeholder: monsterToDisplayDetails.suggestedAC, benchmark: benchmarkStats?.ac},
                        {label: "Hit Points", icon: HeartPulse, field: "editableHP", color: "text-red-400", placeholder: monsterToDisplayDetails.suggestedHP, benchmark: benchmarkStats?.hp},
                        {label: "Attack Bonus", icon: Swords, field: "editableAttackBonus", color: "text-orange-400", placeholder: monsterToDisplayDetails.suggestedAttackBonus, benchmark: benchmarkStats?.attackBonus},
                        {label: "Damage/Round", icon: Bone, field: "editableDamagePerRound", color: "text-amber-400", placeholder: monsterToDisplayDetails.suggestedDamagePerRound, benchmark: benchmarkStats?.damagePerRound},
                    ].map(stat => (
                        <div key={stat.field} className="space-y-1">
                            <Label htmlFor={stat.field} className={`flex items-center gap-1 text-xs ${stat.color}`}><stat.icon className="h-3 w-3"/> {stat.label}</Label>
                            <Input
                                id={stat.field}
                                value={monsterToDisplayDetails[stat.field as keyof typeof monsterToDisplayDetails] as string ?? ''}
                                onChange={(e) => handleStatChange(stat.field as keyof Pick<DisplayMonsterConceptOutput, 'editableAC' | 'editableHP' | 'editableAttackBonus' | 'editableDamagePerRound'>, e.target.value)}
                                placeholder={stat.placeholder || "e.g., 15"}
                                className="h-8 text-xs"
                            />
                            {stat.benchmark !== undefined && <p className="text-xs text-muted-foreground">Benchmark: {stat.benchmark}</p>}
                        </div>
                    ))}
                     <div className="col-span-2 space-y-1">
                        <Label htmlFor="editableSaveDC" className="flex items-center gap-1 text-xs text-purple-400"><Crosshair className="h-3 w-3"/> Primary Save DC</Label>
                        <Input
                            id="editableSaveDC"
                            value={monsterToDisplayDetails.editableSaveDC ?? ''}
                            onChange={(e) => handleStatChange('editableSaveDC', e.target.value)}
                            placeholder={monsterToDisplayDetails.suggestedSaveDC || "e.g., 13"}
                            className="h-8 text-xs"
                        />
                         {benchmarkStats?.saveDc !== undefined && <p className="text-xs text-muted-foreground">Benchmark: {benchmarkStats.saveDc}</p>}
                    </div>
                  </div>

                  {monsterToDisplayDetails.appliedTraits && monsterToDisplayDetails.appliedTraits.length > 0 && (
                    <div>
                      <h4 className="text-md font-semibold mt-3 mb-1">Applied Traits (from {monsterToDisplayDetails.generationInput.creatureType} template):</h4>
                      <div className="space-y-2 text-sm">
                        {monsterToDisplayDetails.appliedTraits.map((trait) => (
                          <div key={`applied-trait-${trait.name}`} className="p-2 border rounded-md bg-muted/20">
                            <div className="flex justify-between items-start">
                                <strong className="block text-xs font-medium text-primary">{trait.name}</strong>
                                {trait.editedDescription && (
                                     <Button variant="ghost" size="xs" onClick={() => handleResetTraitOrPowerDescription(trait.name, 'appliedTrait')} className="text-xs h-6 px-1 py-0.5">Reset</Button>
                                )}
                            </div>
                            <Textarea
                              value={trait.editedDescription ?? trait.calculatedDescription ?? trait.originalDescription}
                              onChange={(e) => handleTraitOrPowerDescriptionChange(trait.name, e.target.value, 'appliedTrait')}
                              className="mt-1 w-full text-xs min-h-[60px]"
                              placeholder="Trait description..."
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {monsterToDisplayDetails.templateSpecificPowers && monsterToDisplayDetails.templateSpecificPowers.length > 0 && (
                    <Card className="mt-4">
                      <CardHeader className="p-3">
                        <CardTitle className="text-sm flex items-center gap-1"><Dice5 className="h-4 w-4"/>Template Powers ({monsterToDisplayDetails.generationInput.creatureType})</CardTitle>
                         <CardDescription className="text-xs">Select powers to add. Descriptions update with CR.</CardDescription>
                      </CardHeader>
                      <CardContent className="p-3 space-y-2 max-h-48 overflow-y-auto">
                        {monsterToDisplayDetails.templateSpecificPowers.map((power) => (
                          <div key={`select-template-power-${power.id}`} className="flex items-start space-x-2 p-2 border rounded-md text-xs">
                            <Checkbox
                              id={`tsp-${power.id}`}
                              checked={power.selected}
                              onCheckedChange={() => handleToggleTemplatePower(power.id)}
                            />
                            <div className="grid gap-1.5 leading-none">
                                <label htmlFor={`tsp-${power.id}`} className="font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                                    {power.name}
                                </label>
                                <p className="text-muted-foreground whitespace-pre-wrap">{power.calculatedDescription ?? power.originalDescription}</p>
                            </div>
                          </div>
                        ))}
                      </CardContent>
                    </Card>
                  )}
                   
                  {monsterToDisplayDetails.templateSpecificPowers?.filter(p=>p.selected).length > 0 && (
                        <div>
                        <h4 className="text-md font-semibold mt-3 mb-1">Selected Template Powers:</h4>
                        <div className="space-y-2 text-sm">
                            {monsterToDisplayDetails.templateSpecificPowers.filter(p => p.selected).map((power) => (
                                <div key={`template-power-${power.id}`} className="p-2 border rounded-md bg-muted/20">
                                    <div className="flex justify-between items-start">
                                        <strong className="block text-xs font-medium text-primary">{power.name}</strong>
                                        {power.editedDescription && (
                                            <Button variant="ghost" size="xs" onClick={() => handleResetTraitOrPowerDescription(power.id, 'templateSpecificPower')} className="text-xs h-6 px-1 py-0.5">Reset</Button>
                                        )}
                                    </div>
                                    <Textarea
                                      value={power.editedDescription ?? power.calculatedDescription ?? power.originalDescription}
                                      onChange={(e) => handleTraitOrPowerDescriptionChange(power.id, e.target.value, 'templateSpecificPower')}
                                      className="mt-1 w-full text-xs min-h-[60px]"
                                      placeholder="Power description..."
                                    />
                                </div>
                            ))}
                        </div>
                        </div>
                    )}
                  
                  <Card className="mt-4">
                      <CardHeader className="p-3">
                        <CardTitle className="text-sm flex items-center gap-1"><BookOpen className="h-4 w-4"/>Common Monster Powers</CardTitle>
                        <CardDescription className="text-xs">Select general powers to add. Descriptions update with CR.</CardDescription>
                      </CardHeader>
                      <CardContent className="p-3 space-y-2 max-h-48 overflow-y-auto">
                        {commonMonsterPowers.map((power) => (
                          <div key={`select-common-power-${power.id}`} className="flex items-start space-x-2 p-2 border rounded-md text-xs">
                            <Checkbox
                              id={`cmp-${power.id}`}
                              checked={monsterToDisplayDetails.selectedCommonPowers?.some(p => p.id === power.id)}
                              onCheckedChange={() => handleToggleCommonPower(power.id)}
                            />
                             <div className="grid gap-1.5 leading-none">
                                <label htmlFor={`cmp-${power.id}`} className="font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                                    {power.name}
                                </label>
                                <p className="text-muted-foreground whitespace-pre-wrap">{calculateCRPlaceholders(power.description, monsterToDisplayDetails.generationInput.challengeRating)}</p>
                            </div>
                          </div>
                        ))}
                      </CardContent>
                    </Card>

                  {monsterToDisplayDetails.selectedCommonPowers && monsterToDisplayDetails.selectedCommonPowers.length > 0 && (
                    <div>
                      <h4 className="text-md font-semibold mt-3 mb-1">Selected Common Powers:</h4>
                       <div className="space-y-2 text-sm">
                        {monsterToDisplayDetails.selectedCommonPowers.map((power) => (
                          <div key={`common-power-${power.id}`} className="p-2 border rounded-md bg-muted/20">
                             <div className="flex justify-between items-start">
                                <strong className="block text-xs font-medium text-primary">{power.name}</strong>
                                {power.editedDescription && (
                                     <Button variant="ghost" size="xs" onClick={() => handleResetTraitOrPowerDescription(power.id, 'selectedCommonPower')} className="text-xs h-6 px-1 py-0.5">Reset</Button>
                                )}
                            </div>
                            <Textarea
                              value={power.editedDescription ?? power.calculatedDescription ?? power.originalDescription}
                              onChange={(e) => handleTraitOrPowerDescriptionChange(power.id, e.target.value, 'selectedCommonPower')}
                              className="mt-1 w-full text-xs min-h-[60px]"
                              placeholder="Power description..."
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <Card className="mt-4">
                    <CardHeader className="p-3">
                        <CardTitle className="text-sm flex items-center gap-1"><WandSparkles className="h-4 w-4"/>Themed Monster Powers</CardTitle>
                        <CardDescription className="text-xs">Select themed powers. Descriptions update with CR.</CardDescription>
                    </CardHeader>
                    <CardContent className="p-3">
                        <Accordion type="single" collapsible className="w-full">
                        {themedPowerCategories.map(category => (
                            <AccordionItem value={category} key={category}>
                            <AccordionTrigger className="text-xs py-2">{category} Powers</AccordionTrigger>
                            <AccordionContent className="space-y-2 pt-2 max-h-48 overflow-y-auto">
                                {themedMonsterPowers.filter(p => p.theme === category).map(power => (
                                <div key={`select-themed-power-${power.id}`} className="flex items-start space-x-2 p-2 border rounded-md text-xs">
                                    <Checkbox
                                    id={`tmp-${power.id}`}
                                    checked={monsterToDisplayDetails.selectedThemedPowers?.some(p => p.id === power.id)}
                                    onCheckedChange={() => handleToggleThemedPower(power.id)}
                                    />
                                    <div className="grid gap-1.5 leading-none">
                                        <label htmlFor={`tmp-${power.id}`} className="font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                                            {power.name}
                                        </label>
                                        <p className="text-muted-foreground whitespace-pre-wrap">{calculateCRPlaceholders(power.description, monsterToDisplayDetails.generationInput.challengeRating)}</p>
                                    </div>
                                </div>
                                ))}
                            </AccordionContent>
                            </AccordionItem>
                        ))}
                        </Accordion>
                    </CardContent>
                  </Card>

                  {monsterToDisplayDetails.selectedThemedPowers && monsterToDisplayDetails.selectedThemedPowers.length > 0 && (
                    <div>
                      <h4 className="text-md font-semibold mt-3 mb-1">Selected Themed Powers:</h4>
                       <div className="space-y-2 text-sm">
                        {monsterToDisplayDetails.selectedThemedPowers.map((power) => (
                          <div key={`themed-power-${power.id}`} className="p-2 border rounded-md bg-muted/20">
                             <div className="flex justify-between items-start">
                                <strong className="block text-xs font-medium text-primary">{power.name} ({power.theme})</strong>
                                {power.editedDescription && (
                                     <Button variant="ghost" size="xs" onClick={() => handleResetTraitOrPowerDescription(power.id, 'selectedThemedPower')} className="text-xs h-6 px-1 py-0.5">Reset</Button>
                                )}
                            </div>
                            <Textarea
                              value={power.editedDescription ?? power.calculatedDescription ?? power.originalDescription}
                              onChange={(e) => handleTraitOrPowerDescriptionChange(power.id, e.target.value, 'selectedThemedPower')}
                              className="mt-1 w-full text-xs min-h-[60px]"
                              placeholder="Power description..."
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}


                  {(isCandidate || (monsterToDisplayDetails && monsterToDisplayDetails.id !== 'candidate')) && (
                    <div className="flex flex-col sm:flex-row gap-2 mt-4 pt-4 border-t">
                      <Button onClick={handleAddToProject} className="flex-1">
                        <PlusCircle className="mr-2 h-4 w-4" /> {isCandidate ? "Add to Project Monsters" : "Update Saved Monster"}
                      </Button>
                      {isCandidate && (
                        <Button onClick={handleRetryGeneration} variant="outline" className="flex-1">
                          <RotateCcw className="mr-2 h-4 w-4" /> Retry Generation
                        </Button>
                      )}
                    </div>
                  )}
                  {!isCandidate && monsterToDisplayDetails && (
                      <PrintButton
                          variant="outline"
                          className="w-full mt-4"
                      />
                  )}
                </div>
              </ScrollArea>
            )}
          </CardContent>
        </Card>
      </div>

      <Separator />
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Next Steps & Navigation</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            <Link href={`/projects/${projectId}/quest-generator`} passHref legacyBehavior>
                <Button variant="outline" className="w-full group text-sm">
                    <ScrollText className="mr-2 h-4 w-4"/> Quest Design Studio <ArrowRight className="ml-auto h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Button>
            </Link>
            <Link href={`/projects/${projectId}/npc-generator`} passHref legacyBehavior>
                <Button variant="outline" className="w-full group text-sm">
                    <Users className="mr-2 h-4 w-4"/> NPC Generator <ArrowRight className="ml-auto h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Button>
            </Link>
            <Link href={`/projects/${projectId}/encounter-builder`} passHref legacyBehavior>
                <Button variant="outline" className="w-full group text-sm">
                    <Swords className="mr-2 h-4 w-4"/> Story Encounter Builder <ArrowRight className="ml-auto h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Button>
            </Link>
            <Link href={`/projects/${projectId}/sirr-implementor`} passHref legacyBehavior>
                <Button variant="outline" className="w-full group text-sm">
                    <Zap className="mr-2 h-4 w-4"/> S.I.R.R. Implementor <ArrowRight className="ml-auto h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Button>
            </Link>
            <Link href={`/projects/${projectId}/clue-web`} passHref legacyBehavior>
                <Button variant="outline" className="w-full group text-sm">
                    <Network className="mr-2 h-4 w-4"/> Clue Web <ArrowRight className="ml-auto h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Button>
            </Link>
            <Link href={`/projects/${projectId}/treasure-generator`} passHref legacyBehavior>
                <Button variant="outline" className="w-full group text-sm">
                    <Gift className="mr-2 h-4 w-4"/> Treasure Generator <ArrowRight className="ml-auto h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Button>
            </Link>
             <Link href={`/projects/${projectId}/summary`} passHref legacyBehavior>
                <Button variant="outline" className="w-full group text-sm">
                    <ClipboardList className="mr-2 h-4 w-4"/> Project Summary <ArrowRight className="ml-auto h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Button>
            </Link>
        </CardContent>
      </Card>
    </div>
  );
}


