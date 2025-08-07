
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Zap, ShieldAlert, ChevronsRight, AlertTriangle, CheckCircle2, HelpCircle, PlusSquare, RefreshCw, Trash2, ListOrdered, ClipboardPlus, LayoutDashboard, ScrollText, Users, Network, ClipboardList as SummaryIcon, ArrowRight, Gift, Skull, Swords, Brain, ChevronDown, Cpu, Server, Layers } from "lucide-react";
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useParams } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { generateDynamicScenario, type GenerateDynamicScenarioInput } from '@/ai/flows/generate-dynamic-scenario';
import { generateAdditionalElements, type GenerateAdditionalElementsInput } from '@/ai/flows/generate-additional-elements';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import type { GenerateQuestOutput } from '@/ai/flows/generate-quest';
import { ScrollArea } from '@/components/ui/scroll-area';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Separator } from '@/components/ui/separator';
import Link from 'next/link';
import type { ModelConfiguration, ModelConnection, GeneratorPreferences, GeneratorSpecificPreferences, GeneratorId } from '@/app/ai-settings/page';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';


interface EncounterTemplateData {
  id: string;
  title: string;
  sirrType: 'Shift' | 'Impose' | 'Raise' | 'Resolve';
  description: string;
  elements: string[];
  staticExample: string;
}

interface DynamicEncounterTemplate extends EncounterTemplateData {
  currentDynamicScenario?: string;
  isLoadingScenario?: boolean;
  isLoadingElements?: boolean;
}

interface SirrBeat {
  id: string;
  sirrType: 'Shift' | 'Impose' | 'Raise' | 'Resolve';
  templateTitle: string;
  selectedElementText: string;
  generatedScenarioText: string;
}

type ExtendedGenerateQuestOutput = GenerateQuestOutput & { sirrEncounterFlowDetails?: string };

const initialEncounterTemplates: EncounterTemplateData[] = [
  {
    id: 'shift-weather',
    title: 'Sudden Weather Shift',
    sirrType: 'Shift',
    description: 'The environment dramatically changes, affecting visibility, movement, or available cover.',
    elements: ['Heavy fog rolls in', 'Sudden blizzard', 'Flash flood', 'Magical darkness', 'Acid rain', 'Howling dust storm'],
    staticExample: 'As the party enters the ancient ruins, a thick, unnatural fog quickly envelops the area, reducing visibility to 5 feet and muffling sounds. Creatures accustomed to the fog gain an advantage on stealth checks.'
  },
  {
    id: 'shift-terrain',
    title: 'Dynamic Terrain Alteration',
    sirrType: 'Shift',
    description: 'The battlefield itself transforms, creating new obstacles or opportunities.',
    elements: ['Earthquake opens fissures', 'Illusory floor disappears', 'Rising water levels', 'Platforms begin to move or crumble', 'Gravity reverses locally', 'A section of the forest animates'],
    staticExample: 'During the fight in the cavern, a tremor shakes the ground. A section of the floor crumbles away, revealing a chasm, while stalactites fall from the ceiling, creating difficult terrain and potential hazards.'
  },
  {
    id: 'impose-reinforcements',
    title: 'Unexpected Reinforcements',
    sirrType: 'Impose',
    description: 'New adversaries arrive mid-encounter, complicating the situation and potentially changing enemy tactics.',
    elements: ['Hidden sentries join the fray', 'A monster\'s call summons allies', 'Enemies arrive from an unexpected direction', 'A rival faction ambushes both sides', 'Civilians caught in the crossfire'],
    staticExample: 'Just as the adventurers gain the upper hand against the goblin skirmishers, a horn blows in the distance. A moment later, a hobgoblin captain and two heavily armored bugbears charge in from a hidden passage.'
  },
  {
    id: 'impose-curse',
    title: 'Sudden Magical Affliction',
    sirrType: 'Impose',
    description: 'A magical trap or enemy ability inflicts a debilitating curse or condition on one or more party members.',
    elements: ['Curse of Weakness', 'Magical Silence', 'Forced Polymorph', 'Illusory Fear', 'Anti-magic field appears', 'Possession attempt'],
    staticExample: 'As the rogue attempts to disarm the chest, a spectral hand lashes out, touching them. They must succeed on a Wisdom saving throw or be afflicted by a curse that imposes disadvantage on all attack rolls for the next hour.'
  },
  {
    id: 'raise-ticking-clock',
    title: 'Ticking Clock Hazard',
    sirrType: 'Raise',
    description: 'The stakes are heightened by a time-sensitive threat or objective that demands immediate attention.',
    elements: ['Collapsing structure', 'A ritual nears completion', 'A prisoner is about to be executed', 'A magical ward is failing', 'A spreading fire', 'A magical disease takes hold'],
    staticExample: 'While battling the cultists, the party notices the large arcane crystal in the center of the room pulsing with dangerous energy. An NPC ally shouts, "We have to stop the ritual before the crystal explodes!" They have 3 rounds.'
  },
  {
    id: 'raise-hostage',
    title: 'Hostage Situation',
    sirrType: 'Raise',
    description: 'An enemy takes a hostage or threatens a valuable non-combatant, forcing a change in tactics.',
    elements: ['Villain grabs an NPC', 'Ally is trapped and vulnerable', 'Bomb threatened to detonate near innocents', 'A critical item is held hostage'],
    staticExample: 'The bandit leader, seeing his forces dwindle, grabs the terrified innkeeper and holds a dagger to his throat, demanding the party drop their weapons.'
  },
  {
    id: 'resolve-environmental-aid',
    title: 'Environmental Boon',
    sirrType: 'Resolve',
    description: 'A change in the environment or a discovered element offers a new path to victory or a significant advantage.',
    elements: ['A weakened pillar can be toppled', 'A hidden lever deactivates traps', 'A friendly creature intervenes', 'A powerful artifact is revealed', 'Sudden rainstorm douses fires', 'An enemy\'s magical item malfunctions'],
    staticExample: 'Cornered by the stone golem, the wizard spots a series of ancient glyphs on a nearby wall. A quick arcana check reveals they can be activated to temporarily paralyze constructs in the room, offering a chance to escape or regroup.'
  },
  {
    id: 'resolve-moral-dilemma',
    title: 'Moral Dilemma Resolution',
    sirrType: 'Resolve',
    description: 'The encounter concludes based on a difficult moral choice made by the players, not just combat.',
    elements: ['Spare a surrendering enemy who begs for mercy', 'Choose which of two innocents to save', 'Ally with a lesser evil to defeat a greater one', 'Sacrifice a valued item for a greater good'],
    staticExample: 'The defeated cult leader offers a vital piece of information in exchange for her life. The party must decide whether to trust her or exact justice.'
  },
];


const sirrColors: Record<'Shift' | 'Impose' | 'Raise' | 'Resolve', string> = {
  Shift: 'bg-blue-500 hover:bg-blue-600',
  Impose: 'bg-red-500 hover:bg-red-600',
  Raise: 'bg-yellow-500 hover:bg-yellow-600 text-slate-800',
  Resolve: 'bg-green-500 hover:bg-green-600',
};

const sirrIcons = {
  Shift: AlertTriangle,
  Impose: ShieldAlert,
  Raise: ChevronsRight,
  Resolve: CheckCircle2,
};

interface Project {
  id: string;
  name: string;
  createdAt: string;
}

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

export default function SirrImplementorPage() {
  const [activeFilter, setActiveFilter] = useState<'All' | DynamicEncounterTemplate['sirrType']>('Shift'); 
  const params = useParams();
  const projectId = params.projectId as string;
  const [projectName, setProjectName] = useState<string>('');
  const [isClient, setIsClient] = useState(false);
  const { toast } = useToast();

  const [encounterTemplates, setEncounterTemplates] = useState<DynamicEncounterTemplate[]>(
    initialEncounterTemplates.map(t => ({ ...t })) 
  );
  const [selectedElementsForScenario, setSelectedElementsForScenario] = useState<Record<string, string | null>>({});
  const [questContext, setQuestContext] = useState<GenerateDynamicScenarioInput['questContext']>(undefined);
  const [encounterBeats, setEncounterBeats] = useState<SirrBeat[]>([]);
  
  const [modelConfigurations, setModelConfigurations] = useState<ModelConfiguration[] | null>(null);
  const [userModelConnections, setUserModelConnections] = useState<ModelConnection[] | null>(null);
  const [generatorPreferences, setGeneratorPreferences] = useState<GeneratorPreferences | null>(null);
  const [effectiveConfigDisplay, setEffectiveConfigDisplay] = useState<{ name: string; icon?: JSX.Element; baseModelId?: string; }>({ name: "Loading...", icon: <LoadingSpinner size={16}/> });
  const [pageSelectedAiConfigId, setPageSelectedAiConfigId] = useState<string>('use-effective-default');

  const getEncounterBeatsKey = (id: string) => `questforge-encounter-beats-${id}`;
  const getQuestKey = (id: string) => `questforge-quest-${id}`;

  useEffect(() => {
    setIsClient(true);
    if (projectId) {
      const storedProjects = localStorage.getItem('questforge-projects');
      if (storedProjects) {
        const projects: Project[] = JSON.parse(storedProjects);
        const currentProject = projects.find(p => p.id === projectId);
        if (currentProject) {
          setProjectName(currentProject.name);
          document.title = `S.I.R.R. Implementor - ${currentProject.name} | QuestForge AI`;
        } else {
          document.title = `S.I.R.R. Implementor | QuestForge AI`;
        }
      }
      
      const questKey = getQuestKey(projectId);
      const storedQuest = localStorage.getItem(questKey);
      if (storedQuest) {
        const parsedQuest: GenerateQuestOutput & {genre?: string; settingStyle?: string} = JSON.parse(storedQuest);
        setQuestContext({
          genre: parsedQuest.genre,
          settingStyle: parsedQuest.settingStyle,
          summary: parsedQuest.summary,
        });
      }

      const beatsKey = getEncounterBeatsKey(projectId);
      const storedBeats = localStorage.getItem(beatsKey);
      if (storedBeats) {
        setEncounterBeats(JSON.parse(storedBeats));
      }
      
      const storedConfigsData = localStorage.getItem('questforge-model-configurations');
      if (storedConfigsData) setModelConfigurations(JSON.parse(storedConfigsData)); else setModelConfigurations([]);
      const storedConnectionsData = localStorage.getItem('questforge-model-connections');
      if (storedConnectionsData) setUserModelConnections(JSON.parse(storedConnectionsData)); else setUserModelConnections([]);
      const storedGeneratorPrefsData = localStorage.getItem('questforge-generator-preferences');
      if (storedGeneratorPrefsData) setGeneratorPreferences(JSON.parse(storedGeneratorPrefsData)); else setGeneratorPreferences({ globalDefaultAiConfigId: 'use-genkit-default' });
    } else {
      document.title = `S.I.R.R. Implementor | QuestForge AI`;
    }
  }, [projectId]);

  useEffect(() => {
    if (isClient && projectId) {
      localStorage.setItem(getEncounterBeatsKey(projectId), JSON.stringify(encounterBeats));
    }
  }, [encounterBeats, isClient, projectId]);

  useEffect(() => {
    if (isClient && modelConfigurations !== null && userModelConnections !== null && generatorPreferences !== null) {
      const allConns = [ staticConnectedProvider as ModelConnection, ...(userModelConnections || []) ];
      setEffectiveConfigDisplay(getEffectiveAiConfigDisplay('SIRRImplementor', generatorPreferences, modelConfigurations, allConns));
    }
  }, [isClient, modelConfigurations, userModelConnections, generatorPreferences]);

  const getModelIdAndTokens = () => {
    let modelId: string | undefined = undefined;
    if (pageSelectedAiConfigId !== 'use-effective-default' && modelConfigurations) {
      const selectedConfig = modelConfigurations.find(mc => mc.id === pageSelectedAiConfigId);
      modelId = selectedConfig?.baseModelId;
    } else if (effectiveConfigDisplay.baseModelId) {
      modelId = effectiveConfigDisplay.baseModelId;
    }

    let maxTokens: number | undefined = undefined;
    if (isClient) {
        const storedMaxTokens = localStorage.getItem('questforge-global-max-output-tokens');
        if (storedMaxTokens) {
            const parsed = parseInt(storedMaxTokens, 10);
            if (!isNaN(parsed) && parsed > 0) {
                maxTokens = parsed;
            }
        }
    }
    return { modelId, maxTokens };
  };

  const handleElementClick = async (templateId: string, elementText: string) => {
    setSelectedElementsForScenario(prev => ({ ...prev, [templateId]: elementText }));
    setEncounterTemplates(prev => prev.map(t => t.id === templateId ? { ...t, isLoadingScenario: true, currentDynamicScenario: undefined } : t));

    const template = encounterTemplates.find(t => t.id === templateId);
    if (!template) return;

    const { modelId, maxTokens } = getModelIdAndTokens();

    try {
      const input: GenerateDynamicScenarioInput = {
        sirrType: template.sirrType,
        templateTitle: template.title,
        templateDescription: template.description,
        selectedElementText: elementText,
        questContext: questContext,
        modelId: modelId,
        maxOutputTokens: maxTokens,
      };
      const result = await generateDynamicScenario(input);
      setEncounterTemplates(prev => prev.map(t => t.id === templateId ? { ...t, currentDynamicScenario: result.generatedScenarioText, isLoadingScenario: false } : t));
      toast({ title: "Scenario Generated", description: `Dynamic scenario for "${elementText}" is ready.` });
    } catch (error) {
      console.error("Error generating dynamic scenario:", error);
      toast({ title: "Error", description: "Could not generate dynamic scenario.", variant: "destructive" });
      setEncounterTemplates(prev => prev.map(t => t.id === templateId ? { ...t, isLoadingScenario: false } : t));
    }
  };

  const handleGenerateMoreElements = async (templateId: string) => {
    setEncounterTemplates(prev => prev.map(t => t.id === templateId ? { ...t, isLoadingElements: true } : t));
    const template = encounterTemplates.find(t => t.id === templateId);
    if (!template) return;

    const { modelId, maxTokens } = getModelIdAndTokens();

    try {
      const input: GenerateAdditionalElementsInput = {
        sirrType: template.sirrType,
        templateTitle: template.title,
        templateDescription: template.description,
        existingElements: template.elements,
        questContext: questContext,
        count: 3,
        modelId: modelId,
        maxOutputTokens: maxTokens,
      };
      const result = await generateAdditionalElements(input);
      setEncounterTemplates(prev => prev.map(t => 
        t.id === templateId 
          ? { ...t, elements: [...new Set([...t.elements, ...result.newElements])], isLoadingElements: false } 
          : t
      ));
      toast({ title: "Elements Generated", description: `Added ${result.newElements.length} new elements to "${template.title}".` });
    } catch (error) {
      console.error("Error generating additional elements:", error);
      toast({ title: "Error", description: "Could not generate additional elements.", variant: "destructive" });
      setEncounterTemplates(prev => prev.map(t => t.id === templateId ? { ...t, isLoadingElements: false } : t));
    }
  };

  const handleAddElementToEncounterFlow = (templateId: string, elementText: string) => {
    const template = encounterTemplates.find(t => t.id === templateId);
    if (template && template.currentDynamicScenario && selectedElementsForScenario[template.id] === elementText) {
      const newBeat: SirrBeat = {
        id: Date.now().toString(),
        sirrType: template.sirrType,
        templateTitle: template.title,
        selectedElementText: elementText,
        generatedScenarioText: template.currentDynamicScenario,
      };
      setEncounterBeats(prev => [...prev, newBeat]);
      toast({
        title: "Element Added to Flow",
        description: `"${elementText}" scenario added to your dynamic event flow.`,
      });
    } else {
      toast({
        title: "Generate Scenario First",
        description: `Please click on "${elementText}" to generate its dynamic scenario before adding to the flow.`,
        variant: "default"
      });
    }
  };

  const removeEncounterBeat = (beatId: string) => {
    setEncounterBeats(prev => prev.filter(beat => beat.id !== beatId));
    toast({ title: "Dynamic Event Beat Removed", variant: "destructive" });
  };
  
  const isElementAdded = (elementText: string, sirrType: SirrBeat['sirrType']) => {
    return encounterBeats.some(beat => beat.selectedElementText === elementText && beat.sirrType === sirrType);
  }

  const handleCompileAndAddToQuest = () => {
    if (encounterBeats.length === 0) {
      toast({ title: "No Beats", description: "Add some S.I.R.R. beats to the flow first.", variant: "destructive" });
      return;
    }

    let flowText = "S.I.R.R. Dynamic Event Flow Details:\n\n";
    const groupedBeats: Partial<Record<SirrBeat['sirrType'], SirrBeat[]>> = {};

    for (const beat of encounterBeats) {
      if (!groupedBeats[beat.sirrType]) {
        groupedBeats[beat.sirrType] = [];
      }
      groupedBeats[beat.sirrType]!.push(beat);
    }

    const sirrOrder: SirrBeat['sirrType'][] = ['Shift', 'Impose', 'Raise', 'Resolve'];

    for (const sirrType of sirrOrder) {
      if (groupedBeats[sirrType] && groupedBeats[sirrType]!.length > 0) {
        flowText += `${sirrType.toUpperCase()}:\n`;
        for (const beat of groupedBeats[sirrType]!) {
          flowText += `- Template: ${beat.templateTitle}\n`;
          flowText += `  Element: ${beat.selectedElementText}\n`;
          flowText += `  Scenario: ${beat.generatedScenarioText.trim()}\n\n`;
        }
      }
    }
    
    const questKey = getQuestKey(projectId);
    const storedQuest = localStorage.getItem(questKey);

    if (storedQuest) {
      const questData: ExtendedGenerateQuestOutput = JSON.parse(storedQuest);
      questData.sirrEncounterFlowDetails = flowText;
      localStorage.setItem(questKey, JSON.stringify(questData));
      toast({
        title: "Dynamic Event Flow Added!",
        description: "The S.I.R.R. event details have been added to your main quest outline.",
      });
    } else {
      toast({
        title: "No Quest Found",
        description: "Please generate a main quest outline first in the Quest Design Studio.",
        variant: "destructive",
      });
    }
  };

  const filteredTemplates = activeFilter === 'All'
    ? encounterTemplates
    : encounterTemplates.filter(template => template.sirrType === activeFilter);

  if (!isClient) {
    return (
      <div className="flex justify-center items-center h-full">
        <Zap className="h-16 w-16 animate-pulse text-primary" />
      </div>
    );
  }
  
  const allAvailableConnections = userModelConnections ? [staticConnectedProvider as ModelConnection, ...userModelConnections] : [staticConnectedProvider as ModelConnection];

  return (
    <div className="container mx-auto py-8 space-y-8">
      <Card className="shadow-xl">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <Zap className="h-8 w-8 text-primary" />
              <div>
                  <CardTitle className="text-3xl">S.I.R.R. Implementor</CardTitle>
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
            Build dynamic event beats for your encounters using S.I.R.R. (Shift, Impose, Raise, Resolve). 
            Use the filters below to focus on each phase. Click elements to generate scenarios and add them to your dynamic event flow.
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
                <p className="text-xs text-muted-foreground mt-2">Select an AI configuration for the next generation on this page. This choice is temporary.</p>
            </CardContent>
          </Card>
           <div className="flex items-center space-x-2 mb-6 pb-4 border-b">
            <span className="text-sm font-medium text-muted-foreground">Current S.I.R.R. Phase:</span>
            {(['Shift', 'Impose', 'Raise', 'Resolve'] as const).map(type => (
              <Button
                key={type}
                variant={activeFilter === type ? 'default' : 'outline'}
                size="sm"
                onClick={() => setActiveFilter(type)}
                className={activeFilter === type ? `${sirrColors[type]} text-primary-foreground` : ''}
              >
                {type}
              </Button>
            ))}
             <Button
                key="All"
                variant={activeFilter === 'All' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setActiveFilter('All')}
              >
                Show All Templates
              </Button>
          </div>
        </CardContent>
      </Card>

    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
            {filteredTemplates.length > 0 ? (
            <Accordion type="single" collapsible className="w-full space-y-4" defaultValue={filteredTemplates[0]?.id}>
                {filteredTemplates.map((template) => {
                const IconComponent = sirrIcons[template.sirrType];
                return (
                    <AccordionItem value={template.id} key={template.id} className="bg-card border border-border rounded-lg shadow-md overflow-hidden">
                    <AccordionTrigger className={`p-6 hover:no-underline hover:bg-muted/50 ${sirrColors[template.sirrType]} text-primary-foreground`}>
                        <div className="flex items-center gap-3 w-full">
                        <IconComponent className="h-6 w-6 shrink-0" />
                        <span className="text-xl font-semibold flex-grow text-left">{template.title}</span>
                        <Badge variant="secondary" className="ml-auto shrink-0">{template.sirrType}</Badge>
                        </div>
                    </AccordionTrigger>
                    <AccordionContent className="p-6 bg-background">
                        <p className="text-muted-foreground mb-4">{template.description}</p>
                        
                        <div className="mb-4">
                        <h4 className="font-semibold mb-2 text-primary">Key Elements:</h4>
                        <ul className="space-y-2 text-sm">
                            {template.elements.map((el, i) => (
                            <li key={i} className={`flex items-center justify-between gap-2 p-2 rounded-md border hover:bg-muted/30 transition-colors ${isElementAdded(el, template.sirrType) ? 'bg-green-500/10 border-green-500/50' : ''}`}>
                                <span 
                                onClick={() => handleElementClick(template.id, el)}
                                className={`cursor-pointer flex-grow ${selectedElementsForScenario[template.id] === el ? 'text-accent font-semibold' : ''}`}
                                >
                                {el}
                                </span>
                                <Button 
                                variant="ghost" 
                                size="sm" 
                                onClick={() => handleAddElementToEncounterFlow(template.id, el)}
                                disabled={!(selectedElementsForScenario[template.id] === el && template.currentDynamicScenario) || isElementAdded(el, template.sirrType)}
                                title={isElementAdded(el, template.sirrType) ? "Element already added" : "Add this element's scenario to dynamic event flow"}
                                className="text-xs px-2 py-1 h-auto"
                                >
                                <PlusSquare className="h-3 w-3 mr-1" /> {isElementAdded(el, template.sirrType) ? "Added" : "Add to Flow"}
                                </Button>
                            </li>
                            ))}
                        </ul>
                        <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={() => handleGenerateMoreElements(template.id)} 
                            disabled={template.isLoadingElements}
                            className="mt-3 w-full"
                        >
                            {template.isLoadingElements ? <LoadingSpinner size={16}/> : <RefreshCw className="h-4 w-4 mr-2"/>}
                            Generate More Elements
                        </Button>
                        </div>

                        <div>
                        <h4 className="font-semibold mb-2 text-primary">Dynamic Scenario Example:</h4>
                        {template.isLoadingScenario ? (
                            <div className="flex items-center justify-center p-3 bg-muted rounded-md min-h-[60px]">
                            <LoadingSpinner /> 
                            <span className="ml-2 text-muted-foreground">Generating scenario...</span>
                            </div>
                        ) : template.currentDynamicScenario && selectedElementsForScenario[template.id] ? (
                            <p className="text-sm italic p-3 bg-muted rounded-md min-h-[60px] whitespace-pre-wrap">
                            <span className="font-bold not-italic text-accent">For "{selectedElementsForScenario[template.id]}": </span>
                            {template.currentDynamicScenario}
                            </p>
                        ) : (
                            <p className="text-sm italic p-3 bg-muted/50 rounded-md min-h-[60px]">
                            Click a key element above to generate a dynamic scenario for it. The original static example was: "{template.staticExample}"
                            </p>
                        )}
                        </div>
                    </AccordionContent>
                    </AccordionItem>
                );
                })}
            </Accordion>
            ) : (
            <Card>
                <CardContent className="py-10 flex flex-col items-center justify-center text-center">
                <HelpCircle className="w-16 h-16 text-muted-foreground mb-4" />
                <h3 className="text-xl font-semibold mb-2">No Templates Found</h3>
                <p className="text-muted-foreground">
                    No S.I.R.R. templates match the current phase. Try selecting a different phase.
                </p>
                </CardContent>
            </Card>
            )}
        </div>
        <Card className="lg:col-span-1 sticky top-8 max-h-[calc(100vh-6rem)] flex flex-col">
            <CardHeader>
                <div className="flex items-center gap-2">
                    <ListOrdered className="h-6 w-6 text-primary"/>
                    <CardTitle>Your Dynamic Event Flow ({encounterBeats.length})</CardTitle>
                </div>
                <CardDescription>The sequence of S.I.R.R. beats you've added.</CardDescription>
            </CardHeader>
            <CardContent className="flex-grow overflow-hidden">
                {encounterBeats.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No S.I.R.R. beats added yet. Select elements from the templates and add them to your flow.</p>
                ) : (
                    <ScrollArea className="h-full pr-3"> 
                        <div className="space-y-3">
                            {encounterBeats.map(beat => (
                                <Card key={beat.id} className="p-3 bg-muted/20 relative group">
                                     <Badge className={`${sirrColors[beat.sirrType]} text-primary-foreground mb-1`}>{beat.sirrType}</Badge>
                                    <h4 className="font-semibold text-sm">{beat.templateTitle} - <span className="text-accent">{beat.selectedElementText}</span></h4>
                                    <p className="text-xs text-muted-foreground whitespace-pre-wrap">{beat.generatedScenarioText}</p>
                                    <AlertDialog>
                                        <AlertDialogTrigger asChild>
                                            <Button variant="ghost" size="icon" className="absolute top-1 right-1 text-destructive opacity-50 group-hover:opacity-100 transition-opacity">
                                                <Trash2 className="h-4 w-4"/>
                                            </Button>
                                        </AlertDialogTrigger>
                                        <AlertDialogContent>
                                            <AlertDialogHeader>
                                                <AlertDialogTitle>Remove S.I.R.R. Beat?</AlertDialogTitle>
                                                <AlertDialogDescription>
                                                    Are you sure you want to remove "{beat.selectedElementText}" from your dynamic event flow?
                                                </AlertDialogDescription>
                                            </AlertDialogHeader>
                                            <AlertDialogFooter>
                                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                <AlertDialogAction onClick={() => removeEncounterBeat(beat.id)} className="bg-destructive hover:bg-destructive/90">Remove</AlertDialogAction>
                                            </AlertDialogFooter>
                                        </AlertDialogContent>
                                    </AlertDialog>
                                </Card>
                            ))}
                        </div>
                    </ScrollArea>
                )}
            </CardContent>
            {encounterBeats.length > 0 && (
                 <CardFooter className="mt-auto pt-4 border-t">
                    <Button 
                        onClick={handleCompileAndAddToQuest} 
                        className="w-full"
                        disabled={encounterBeats.length === 0}
                    >
                        <ClipboardPlus className="mr-2 h-4 w-4" />
                        Compile & Add to Quest Outline
                    </Button>
                </CardFooter>
            )}
        </Card>
    </div>
    <Separator className="my-8" />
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
            <Link href={`/projects/${projectId}/monster-generator`} passHref legacyBehavior>
                <Button variant="outline" className="w-full group text-sm">
                    <Skull className="mr-2 h-4 w-4"/> Monster Generator <ArrowRight className="ml-auto h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Button>
            </Link>
            <Link href={`/projects/${projectId}/encounter-builder`} passHref legacyBehavior>
                <Button variant="outline" className="w-full group text-sm">
                    <Swords className="mr-2 h-4 w-4"/> Story Encounter Builder <ArrowRight className="ml-auto h-4 w-4 group-hover:translate-x-1 transition-transform" />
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
                    <SummaryIcon className="mr-2 h-4 w-4"/> Project Summary <ArrowRight className="ml-auto h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Button>
            </Link>
        </CardContent>
      </Card>
    </div>
  );
}
