
'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { generateNpc, type GenerateNpcInput, type GenerateNpcOutput } from '@/ai/flows/generate-npc';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { PrintButton } from '@/components/shared/PrintButton';
import Image from 'next/image';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Users, Palette, Sparkles, Trash2, LayoutDashboard, ScrollText, Zap, Network, ClipboardList, ArrowRight, PlusCircle, RotateCcw, Gift, Skull, Swords, Brain, ChevronDown, Cpu, Server, Layers } from 'lucide-react';
import { useParams } from 'next/navigation';
import { ScrollArea } from '@/components/ui/scroll-area';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import Link from 'next/link';
import { Separator } from '@/components/ui/separator';
import type { ModelConfiguration, ModelConnection, GeneratorPreferences, GeneratorSpecificPreferences, GeneratorId } from '@/app/ai-settings/page';

const formSchema = z.object({
  role: z.string().min(1, "Role is required."),
  traits: z.string().min(1, "Traits are required."),
  motivation: z.string().min(1, "Motivation is required."),
  backstoryDetails: z.string().min(1, "Backstory details are required."),
  portraitStyle: z.string().min(1, "Portrait style is required."),
});

type NpcFormValues = z.infer<typeof formSchema>;

const npcRoles = ['Ally', 'Villain', 'Guide', 'Trickster', 'Neutral', 'Quest Giver', 'Merchant', 'Information Broker'];
const npcTraits = ['Curious', 'Vengeful', 'Kind', 'Deceitful', 'Brave', 'Cowardly', 'Wise', 'Foolish', 'Stoic', 'Eccentric'];
const npcMotivations = ['Revenge', 'Redemption', 'Profit', 'Knowledge', 'Love', 'Power', 'Survival', 'Justice', 'Chaos'];
const portraitStyles = ['Stylized Fantasy', 'Realistic Medieval', 'Anime Sketch', 'Dark Gritty', 'Cartoonish', 'Photorealistic Oil Painting'];

interface Project {
  id: string;
  name: string;
  createdAt: string;
}

export interface DisplayNpcOutput extends Omit<GenerateNpcOutput, 'portraitDataUri'> {
  id: string;
  generationInput?: NpcFormValues;
  portraitDataUri?: string; 
}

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
): { name: string; icon?: JSX.Element; baseModelId?: string } => { // Added baseModelId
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
  
  // Default to Genkit Google AI (gemini-2.0-flash as per genkit.ts)
  baseModelIdToReturn = 'googleai/gemini-2.0-flash';
  return {
    name: "App Default (Genkit - Google AI)",
    icon: getProviderIcon('genkit-google-ai'),
    baseModelId: baseModelIdToReturn,
  };
};


export default function ProjectNpcGeneratorPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [currentlyGeneratedNpcOutput, setCurrentlyGeneratedNpcOutput] = useState<DisplayNpcOutput | null>(null);
  const [selectedNpcId, setSelectedNpcId] = useState<string | null>(null);
  const [projectNpcs, setProjectNpcs] = useState<DisplayNpcOutput[]>([]);
  const { toast } = useToast();
  const params = useParams();
  const projectId = params.projectId as string;
  const [projectName, setProjectName] = useState<string>('');
  const [isClient, setIsClient] = useState(false);
  
  const [modelConfigurations, setModelConfigurations] = useState<ModelConfiguration[] | null>(null);
  const [userModelConnections, setUserModelConnections] = useState<ModelConnection[] | null>(null);
  const [generatorPreferences, setGeneratorPreferences] = useState<GeneratorPreferences | null>(null);
  const [effectiveConfigDisplay, setEffectiveConfigDisplay] = useState<{ name: string; icon?: JSX.Element; baseModelId?: string; }>({ name: "Loading...", icon: <LoadingSpinner size={16}/> });
  const [pageSelectedAiConfigId, setPageSelectedAiConfigId] = useState<string>('use-effective-default');


  const getLocalStorageKey = (id: string) => `questforge-npcs-${id}`;

  useEffect(() => {
    setIsClient(true);
    if (projectId) {
      const storedProjects = localStorage.getItem('questforge-projects');
      if (storedProjects) {
        const projectsList: Project[] = JSON.parse(storedProjects);
        const currentProject = projectsList.find(p => p.id === projectId);
        if (currentProject) {
          setProjectName(currentProject.name);
          document.title = `NPC Generator - ${currentProject.name} | QuestForge AI`;
        } else {
          document.title = `NPC Generator | QuestForge AI`;
        }
      }
      const storedNpcs = localStorage.getItem(getLocalStorageKey(projectId));
      if (storedNpcs) {
        const parsedNpcs: DisplayNpcOutput[] = JSON.parse(storedNpcs);
        setProjectNpcs(parsedNpcs);
      }
      
      const storedConfigsData = localStorage.getItem('questforge-model-configurations');
      if (storedConfigsData) setModelConfigurations(JSON.parse(storedConfigsData)); else setModelConfigurations([]);
      
      const storedConnectionsData = localStorage.getItem('questforge-model-connections');
      if (storedConnectionsData) setUserModelConnections(JSON.parse(storedConnectionsData)); else setUserModelConnections([]);
      
      const storedGeneratorPrefsData = localStorage.getItem('questforge-generator-preferences');
      if (storedGeneratorPrefsData) setGeneratorPreferences(JSON.parse(storedGeneratorPrefsData)); else setGeneratorPreferences({ globalDefaultAiConfigId: 'use-genkit-default' });

    } else {
        document.title = `NPC Generator | QuestForge AI`;
    }
  }, [projectId]); 

  useEffect(() => {
    if (isClient && projectId) {
      try {
        localStorage.setItem(getLocalStorageKey(projectId), JSON.stringify(projectNpcs));
      } catch (error: any) {
         if (error.name === 'QuotaExceededError') {
          toast({
            title: "Storage Full",
            description: "Could not save all NPCs. Browser storage is full. Try removing some items.",
            variant: "destructive",
            duration: 7000,
          });
          console.error("LocalStorage quota exceeded while saving NPCs:", error);
        } else {
          console.error("Error saving NPCs to localStorage:", error);
        }
      }
    }
  }, [projectNpcs, isClient, projectId, toast]);
  
  useEffect(() => {
    if (isClient && modelConfigurations !== null && userModelConnections !== null && generatorPreferences !== null) {
      const allConns = [
        staticConnectedProvider as ModelConnection,
        ...(userModelConnections || [])
      ];
      setEffectiveConfigDisplay(getEffectiveAiConfigDisplay('NPCGenerator', generatorPreferences, modelConfigurations, allConns));
    }
  }, [isClient, modelConfigurations, userModelConnections, generatorPreferences]);


  const form = useForm<NpcFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      role: 'Ally',
      traits: 'Kind, Brave',
      motivation: 'Redemption',
      backstoryDetails: 'Used to be a notorious bandit, now seeks to right their past wrongs. Has a distinct scar over their left eye from a past encounter.',
      portraitStyle: 'Stylized Fantasy',
    },
  });

  async function onSubmit(data: NpcFormValues) {
    setIsLoading(true);
    setCurrentlyGeneratedNpcOutput(null);
    setSelectedNpcId(null); 
    try {
      let modelIdToUse: string | undefined = undefined;
      if (pageSelectedAiConfigId !== 'use-effective-default' && modelConfigurations) {
        const selectedConfig = modelConfigurations.find(mc => mc.id === pageSelectedAiConfigId);
        modelIdToUse = selectedConfig?.baseModelId;
      } else if (effectiveConfigDisplay.baseModelId) {
        modelIdToUse = effectiveConfigDisplay.baseModelId;
      }

      const input: GenerateNpcInput = { ...data, modelId: modelIdToUse };
      const result = await generateNpc(input);
      setCurrentlyGeneratedNpcOutput({...result, generationInput: data, id: 'candidate'}); 
      toast({
        title: "NPC Candidate Generated!",
        description: "Review the NPC and add it to your project list if you like it.",
      });
    } catch (error) {
      console.error("Error generating NPC:", error);
      toast({
        title: "Error",
        description: "Could not generate NPC. Please try again.",
        variant: "destructive",
      });
    }
    setIsLoading(false);
  }

  const handleAddToProjectNpcs = () => {
    if (currentlyGeneratedNpcOutput) {
      const { portraitDataUri, ...npcDataToStore } = currentlyGeneratedNpcOutput;
      const newNpcForStorage: DisplayNpcOutput = {
        ...npcDataToStore,
        id: Date.now().toString(),
        generationInput: currentlyGeneratedNpcOutput.generationInput,
        // portraitDataUri is intentionally omitted here
      };
      setProjectNpcs(prevNpcs => [newNpcForStorage, ...prevNpcs]); 
      setCurrentlyGeneratedNpcOutput(null);
      setSelectedNpcId(newNpcForStorage.id); 
      toast({
        title: "NPC Added!",
        description: "The NPC has been added to your project list. Portrait data is not stored long-term.",
      });
    }
  };

  const handleRetryGeneration = () => {
    if (currentlyGeneratedNpcOutput?.generationInput) {
      onSubmit(currentlyGeneratedNpcOutput.generationInput);
    } else {
        onSubmit(form.getValues());
    }
  };

  const selectNpcToDisplay = (npcId: string) => {
    setCurrentlyGeneratedNpcOutput(null); 
    setSelectedNpcId(npcId);
    const selected = projectNpcs.find(npc => npc.id === npcId);
    if (selected) {
      form.reset(selected.generationInput || form.formState.defaultValues as NpcFormValues);
    }
  };

  const deleteNpc = (npcIdToDelete: string) => {
    setProjectNpcs(prevNpcs => prevNpcs.filter(npc => npc.id !== npcIdToDelete));
    if (selectedNpcId === npcIdToDelete) {
      setSelectedNpcId(null); 
      setCurrentlyGeneratedNpcOutput(null);
      form.reset(); 
    }
    toast({
      title: "NPC Deleted",
      description: "The NPC has been removed from this project.",
      variant: "destructive"
    });
  };
  
  const npcToDisplayDetails: DisplayNpcOutput | null = 
    currentlyGeneratedNpcOutput || 
    (selectedNpcId ? projectNpcs.find(npc => npc.id === selectedNpcId) || null : null);

  if (!isClient) {
    return (
      <div className="flex justify-center items-center h-full">
        <Users className="h-16 w-16 animate-pulse text-primary" />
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
              <Users className="h-8 w-8 text-primary" />
              <div>
                  <CardTitle className="text-3xl">AI NPC Generator</CardTitle>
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
            Create detailed Non-Player Characters for this project. Generate an NPC, then add it to your project list.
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
                      toast({ title: "AI Config Selected", description: `Using "${selectedConfig?.customName || value}" for the next generation on this page. (Backend flow update pending for full model switching).`});
                    } else {
                      toast({ title: "AI Config Reset", description: `Using default AI configuration: "${effectiveConfigDisplay.name}". (Backend flow update pending for full model switching).`});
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

      <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
        <div className="md:col-span-2 space-y-8">
            <Card>
            <CardHeader>
                <CardTitle className="text-2xl">NPC Parameters</CardTitle>
                <CardDescription>Define the characteristics of your NPC.</CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <FormField
                    control={form.control}
                    name="role"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Role</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                            <SelectTrigger><SelectValue placeholder="Select NPC role" /></SelectTrigger>
                            </FormControl>
                            <SelectContent>
                            {npcRoles.map(role => <SelectItem key={role} value={role}>{role}</SelectItem>)}
                            </SelectContent>
                        </Select>
                        <FormMessage />
                        </FormItem>
                    )}
                    />

                    <FormField
                    control={form.control}
                    name="traits"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Traits (comma-separated)</FormLabel>
                        <Input placeholder="e.g., Curious, Vengeful, Kind" {...field} />
                        <FormDescription>You can also select common traits or add your own.</FormDescription>
                        <Select onValueChange={(value) => field.onChange(field.value ? `${field.value}, ${value}`.split(', ').filter(Boolean).join(', '): value)} >
                            <SelectTrigger><SelectValue placeholder="Add a common trait..." /></SelectTrigger>
                            <SelectContent>
                            {npcTraits.map(trait => <SelectItem key={trait} value={trait}>{trait}</SelectItem>)}
                            </SelectContent>
                        </Select>
                        <FormMessage />
                        </FormItem>
                    )}
                    />

                    <FormField
                    control={form.control}
                    name="motivation"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Motivation</FormLabel>
                        <Input placeholder="e.g., Revenge, Redemption" {...field} />
                        <FormDescription>Primary driving force for the NPC.</FormDescription>
                       <Select onValueChange={(value) => field.onChange(value)} value={npcMotivations.includes(field.value) ? field.value : undefined} >
                            <SelectTrigger><SelectValue placeholder="Select a common motivation..." /></SelectTrigger>
                            <SelectContent>
                            {npcMotivations.map(motivation => <SelectItem key={motivation} value={motivation}>{motivation}</SelectItem>)}
                            </SelectContent>
                        </Select>
                        <FormMessage />
                        </FormItem>
                    )}
                    />

                    <FormField
                    control={form.control}
                    name="backstoryDetails"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Backstory Details / Hooks</FormLabel>
                        <FormControl>
                            <Textarea
                            placeholder="Describe key backstory elements or specific history with a character/group..."
                            className="resize-y min-h-[100px]"
                            {...field}
                            />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />

                    <FormField
                    control={form.control}
                    name="portraitStyle"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Portrait Style</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                            <SelectTrigger><SelectValue placeholder="Select portrait style" /></SelectTrigger>
                            </FormControl>
                            <SelectContent>
                            {portraitStyles.map(style => <SelectItem key={style} value={style}>{style}</SelectItem>)}
                            </SelectContent>
                        </Select>
                        <FormMessage />
                        </FormItem>
                    )}
                    />

                    <Button type="submit" disabled={isLoading} className="w-full">
                    {isLoading ? <LoadingSpinner /> : <><Sparkles className="mr-2 h-4 w-4" /> Generate NPC Candidate</>}
                    </Button>
                </form>
                </Form>
            </CardContent>
            </Card>
            {projectNpcs.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Project NPCs ({projectNpcs.length})</CardTitle>
                  <CardDescription>NPCs created for "{projectName}". Click to view.</CardDescription>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[200px] pr-3">
                    <div className="space-y-2">
                      {projectNpcs.map(npc => (
                        <div 
                            key={npc.id} 
                            className={`flex items-center justify-between p-2 border rounded-md hover:bg-muted/50 cursor-pointer ${selectedNpcId === npc.id ? 'bg-accent/20 border-accent' : ''}`} 
                            onClick={() => selectNpcToDisplay(npc.id)}
                        >
                          <span className="text-sm truncate pr-2">
                            {(npc.generationInput?.role || "NPC")}: {(npc.generationInput?.traits || npc.npcDetails.split('\n')[0] || "Nameless").substring(0,25)}...
                          </span>
                           <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10 shrink-0" onClick={(e) => e.stopPropagation()}>
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete NPC?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  This will permanently delete this NPC from your project. This action cannot be undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => deleteNpc(npc.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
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
            <CardTitle className="text-2xl">NPC Display</CardTitle>
            <CardDescription>
                {currentlyGeneratedNpcOutput ? "Newly generated NPC candidate. Add to list or retry." : 
                 selectedNpcId ? "Viewing saved NPC. Parameters loaded in form." : 
                 "Your generated or selected NPC will appear here."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 flex-grow overflow-y-auto">
            {isLoading && (
              <div className="flex flex-col items-center justify-center h-64">
                <LoadingSpinner size={48} />
                <p className="mt-4 text-muted-foreground">Crafting your character...</p>
              </div>
            )}
            {!isLoading && !npcToDisplayDetails && (
               <Alert>
                <Palette className="h-4 w-4" />
                <AlertTitle>Ready to Create or Select?</AlertTitle>
                <AlertDescription>
                  Fill out the NPC parameters and click "Generate NPC Candidate", or select an existing NPC from the list on the left to view its details.
                </AlertDescription>
              </Alert>
            )}
            {!isLoading && npcToDisplayDetails && (
              <div className="space-y-6 readable-content prose prose-sm prose-invert max-w-none">
                {npcToDisplayDetails.portraitDataUri ? (
                  <div className="mb-6 aspect-square relative w-full max-w-md mx-auto rounded-lg overflow-hidden shadow-lg border border-accent">
                    <Image
                      src={npcToDisplayDetails.portraitDataUri}
                      alt="Generated NPC Portrait"
                      fill
                      style={{objectFit: 'cover'}}
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      data-ai-hint="character portrait"
                    />
                  </div>
                ) : (
                  selectedNpcId && ( 
                    <div className="mb-6 aspect-square relative w-full max-w-md mx-auto rounded-lg overflow-hidden shadow-lg border border-muted bg-muted/30 flex items-center justify-center">
                        <Users className="h-24 w-24 text-muted-foreground" />
                        <p className="absolute bottom-2 text-xs text-muted-foreground">Portrait not stored</p>
                    </div>
                  )
                )}
                <div>
                  <h3 className="text-xl font-semibold mb-2">NPC Details</h3>
                  <p className="whitespace-pre-wrap">{npcToDisplayDetails.npcDetails}</p>
                </div>
                 
                {currentlyGeneratedNpcOutput && (
                  <div className="flex flex-col sm:flex-row gap-2 mt-4">
                    <Button onClick={handleAddToProjectNpcs} className="flex-1">
                      <PlusCircle className="mr-2 h-4 w-4" /> Add to Project List
                    </Button>
                    <Button onClick={handleRetryGeneration} variant="outline" className="flex-1">
                      <RotateCcw className="mr-2 h-4 w-4" /> Retry Generation
                    </Button>
                  </div>
                )}
                {selectedNpcId && !currentlyGeneratedNpcOutput && ( 
                     <PrintButton variant="outline" className="w-full mt-4" />
                )}
              </div>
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

