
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
import { generateTreasure, type GenerateTreasureInput, type GenerateTreasureOutput } from '@/ai/flows/generate-treasure';
import { GenerateTreasureInputSchema } from '@/ai/schemas/treasure-generator-types';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { PrintButton } from '@/components/shared/PrintButton';
import Image from 'next/image';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Gift, Sparkles, Trash2, LayoutDashboard, ScrollText, Zap, Network, ClipboardList, Users, PlusCircle, RotateCcw, ArrowRight, Skull, Swords, Brain, ChevronDown, Cpu, Server, Layers } from 'lucide-react';
import { useParams } from 'next/navigation';
import { ScrollArea } from '@/components/ui/scroll-area';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import Link from 'next/link';
import { Separator } from '@/components/ui/separator';
import type { ModelConfiguration, ModelConnection, GeneratorPreferences, GeneratorSpecificPreferences, GeneratorId } from '@/app/ai-settings/page';

type TreasureFormValues = z.infer<typeof GenerateTreasureInputSchema>;

interface Project {
  id: string;
  name: string;
  createdAt: string;
}

export interface DisplayTreasureOutput extends Omit<GenerateTreasureOutput, 'imageDataUri'> {
  id: string;
  generationInput?: TreasureFormValues;
  imageDataUri?: string; 
}

const treasureTypes = [
  'Currency', 'Magic Weapon', 'Magic Armor', 'Magic Wondrous Item', 'Potion', 'Scroll',
  'Gemstones', 'Art Object', 'Mundane Gear', 'Any Non-Magical', 'Any Magical',
];
const rarityHints = ['Common', 'Uncommon', 'Rare', 'Very Rare', 'Legendary', 'Artifact', 'Varies', 'Not Applicable'];
const valueExpectations = ['Small token', 'Minor find', 'Decent reward', 'Significant treasure', 'Major hoard'];
const visualStyles = [
  'Ornate and elven-crafted', 'Crude orcish make', 'Dwarven sturdy and geometric',
  'Glowing with divine energy', 'Pulsating with dark magic', 'Ancient and covered in runes',
  'Simple but well-made', 'Steampunk contraption', 'Nature-infused design',
  'Plain and unassuming', 'Gem-encrusted and opulent'
];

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


export default function ProjectTreasureGeneratorPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [currentlyGeneratedTreasure, setCurrentlyGeneratedTreasure] = useState<DisplayTreasureOutput | null>(null);
  const [selectedTreasureId, setSelectedTreasureId] = useState<string | null>(null);
  const [projectTreasures, setProjectTreasures] = useState<DisplayTreasureOutput[]>([]);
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


  const getLocalStorageKey = (id: string) => `questforge-treasures-${id}`;

  useEffect(() => {
    setIsClient(true);
    if (projectId) {
      const storedProjects = localStorage.getItem('questforge-projects');
      if (storedProjects) {
        const projectsList: Project[] = JSON.parse(storedProjects);
        const currentProject = projectsList.find(p => p.id === projectId);
        if (currentProject) {
          setProjectName(currentProject.name);
          document.title = `Treasure Generator - ${currentProject.name} | QuestForge AI`;
        } else {
          document.title = `Treasure Generator | QuestForge AI`;
        }
      }
      const storedTreasures = localStorage.getItem(getLocalStorageKey(projectId));
      if (storedTreasures) {
        const parsedTreasures: DisplayTreasureOutput[] = JSON.parse(storedTreasures);
        setProjectTreasures(parsedTreasures);
      }
      
      const storedConfigsData = localStorage.getItem('questforge-model-configurations');
      if (storedConfigsData) setModelConfigurations(JSON.parse(storedConfigsData)); else setModelConfigurations([]);
      const storedConnectionsData = localStorage.getItem('questforge-model-connections');
      if (storedConnectionsData) setUserModelConnections(JSON.parse(storedConnectionsData)); else setUserModelConnections([]);
      const storedGeneratorPrefsData = localStorage.getItem('questforge-generator-preferences');
      if (storedGeneratorPrefsData) setGeneratorPreferences(JSON.parse(storedGeneratorPrefsData)); else setGeneratorPreferences({ globalDefaultAiConfigId: 'use-genkit-default' });
    } else {
      document.title = `Treasure Generator | QuestForge AI`;
    }
  }, [projectId]);

  useEffect(() => {
    if (isClient && projectId) {
      try {
        localStorage.setItem(getLocalStorageKey(projectId), JSON.stringify(projectTreasures));
      } catch (error: any) {
        if (error.name === 'QuotaExceededError') {
          toast({
            title: "Storage Full",
            description: "Could not save all treasures. Browser storage is full. Try removing some items from this or other projects.",
            variant: "destructive",
            duration: 10000,
          });
          console.error("LocalStorage quota exceeded while saving treasures:", error);
        } else {
          console.error("Error saving treasures to localStorage:", error);
        }
      }
    }
  }, [projectTreasures, isClient, projectId, toast]);

  useEffect(() => {
    if (isClient && modelConfigurations !== null && userModelConnections !== null && generatorPreferences !== null) {
      const allConns = [ staticConnectedProvider as ModelConnection, ...(userModelConnections || []) ];
      setEffectiveConfigDisplay(getEffectiveAiConfigDisplay('TreasureGenerator', generatorPreferences, modelConfigurations, allConns));
    }
  }, [isClient, modelConfigurations, userModelConnections, generatorPreferences]);


  const form = useForm<TreasureFormValues>({
    resolver: zodResolver(GenerateTreasureInputSchema.omit({modelId: true})),
    defaultValues: {
      treasureContext: "Found in a dusty old chest at the back of a dungeon.",
      treasureType: 'Magic Wondrous Item',
      rarityHint: 'Uncommon',
      valueExpectation: 'Minor find',
      visualStyle: 'Ancient and covered in runes',
      adventureTheme: 'Classic fantasy dungeon crawl',
    },
  });

  const selectedTreasureType = form.watch('treasureType');

  async function onSubmit(data: Omit<TreasureFormValues, 'modelId'>) {
    setIsLoading(true);
    setCurrentlyGeneratedTreasure(null);
    setSelectedTreasureId(null);
    try {
      let modelIdToUse: string | undefined = undefined;
      if (pageSelectedAiConfigId !== 'use-effective-default' && modelConfigurations) {
        const selectedConfig = modelConfigurations.find(mc => mc.id === pageSelectedAiConfigId);
        modelIdToUse = selectedConfig?.baseModelId;
      } else if (effectiveConfigDisplay.baseModelId) {
        modelIdToUse = effectiveConfigDisplay.baseModelId;
      }

      const input: GenerateTreasureInput = { ...data, modelId: modelIdToUse };
      const result = await generateTreasure(input);
      setCurrentlyGeneratedTreasure({ ...result, generationInput: input, id: 'candidate' });
       toast({
        title: "Treasure Candidate Generated!",
        description: "Review the treasure and add it to your project if you like it.",
      });
    } catch (error) {
      console.error("Error generating treasure:", error);
      toast({
        title: "Error",
        description: "Could not generate treasure. Please try again.",
        variant: "destructive",
      });
    }
    setIsLoading(false);
  }

  const handleAddToProject = () => {
    if (currentlyGeneratedTreasure) {
      const { imageDataUri, ...treasureDataToStore } = currentlyGeneratedTreasure;
      const newTreasureForStorage: DisplayTreasureOutput = {
        ...treasureDataToStore,
        id: Date.now().toString(),
        generationInput: currentlyGeneratedTreasure.generationInput,
      };

      setProjectTreasures(prevTreasures => [newTreasureForStorage, ...prevTreasures]);
      setCurrentlyGeneratedTreasure(null); 
      setSelectedTreasureId(newTreasureForStorage.id); 
      toast({
        title: "Treasure Added!",
        description: `"${newTreasureForStorage.name}" has been added to your project treasures. Image data is not stored long-term.`,
      });
    }
  };

  const handleRetryGeneration = () => {
    if (currentlyGeneratedTreasure?.generationInput) {
      const { modelId, ...formData } = currentlyGeneratedTreasure.generationInput;
      onSubmit(formData);
    } else {
      onSubmit(form.getValues());
    }
  };

  const selectTreasureToDisplay = (treasureId: string) => {
    setCurrentlyGeneratedTreasure(null);
    setSelectedTreasureId(treasureId);
    const selected = projectTreasures.find(t => t.id === treasureId);
    if (selected && selected.generationInput) {
      const { modelId, ...formData } = selected.generationInput;
      form.reset(formData);
    } else if (selected) {
      form.reset(form.formState.defaultValues as Omit<TreasureFormValues, 'modelId'>);
    }
  };

  const deleteTreasure = (treasureIdToDelete: string) => {
    setProjectTreasures(prevTreasures => prevTreasures.filter(t => t.id !== treasureIdToDelete));
    if (selectedTreasureId === treasureIdToDelete) {
      setSelectedTreasureId(null);
      setCurrentlyGeneratedTreasure(null);
      form.reset(form.formState.defaultValues as Omit<TreasureFormValues, 'modelId'>);
    }
    toast({
      title: "Treasure Deleted",
      description: "The treasure has been removed from this project.",
      variant: "destructive"
    });
  };

  const treasureToDisplayDetails: DisplayTreasureOutput | null =
    currentlyGeneratedTreasure ||
    (selectedTreasureId ? projectTreasures.find(t => t.id === selectedTreasureId) || null : null);

  if (!isClient) {
    return (
      <div className="flex justify-center items-center h-full">
        <Gift className="h-16 w-16 animate-pulse text-primary" />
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
              <Gift className="h-8 w-8 text-primary" />
              <div>
                <CardTitle className="text-3xl">AI Treasure Generator</CardTitle>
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
            Describe the context and desired style, and let the AI craft unique treasures for your project.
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
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
        <div className="md:col-span-2 space-y-8">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">Treasure Parameters</CardTitle>
              <CardDescription>Define the kind of treasure you want to generate.</CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <FormField
                    control={form.control}
                    name="treasureContext"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Treasure Context</FormLabel>
                        <FormControl>
                          <Textarea placeholder="e.g., In a dragon's hoard, Reward for quest completion" {...field} className="min-h-[80px]" />
                        </FormControl>
                        <FormDescription>Where or how is this treasure found/awarded?</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="treasureType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Treasure Type</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl><SelectTrigger><SelectValue placeholder="Select treasure type" /></SelectTrigger></FormControl>
                          <SelectContent><ScrollArea className="h-[200px]">
                            {treasureTypes.map(type => <SelectItem key={type} value={type}>{type}</SelectItem>)}
                          </ScrollArea></SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  {(selectedTreasureType?.includes('Magic') || selectedTreasureType === 'Potion' || selectedTreasureType === 'Scroll') && (
                    <FormField
                      control={form.control}
                      name="rarityHint"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Rarity Hint (for magical items)</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl><SelectTrigger><SelectValue placeholder="Select rarity" /></SelectTrigger></FormControl>
                            <SelectContent>
                              {rarityHints.map(rarity => <SelectItem key={rarity} value={rarity}>{rarity}</SelectItem>)}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}
                  <FormField
                    control={form.control}
                    name="valueExpectation"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Value Expectation</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl><SelectTrigger><SelectValue placeholder="Select value expectation" /></SelectTrigger></FormControl>
                          <SelectContent>
                            {valueExpectations.map(val => <SelectItem key={val} value={val}>{val}</SelectItem>)}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="visualStyle"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Visual Style</FormLabel>
                         <Input placeholder="e.g., Ornate and elven-crafted" {...field} />
                         <FormDescription>Or select a common style:</FormDescription>
                        <Select onValueChange={(v) => field.onChange(v)} value={visualStyles.includes(field.value) ? field.value: undefined}>
                          <FormControl><SelectTrigger><SelectValue placeholder="Select visual style..." /></SelectTrigger></FormControl>
                          <SelectContent><ScrollArea className="h-[200px]">
                            {visualStyles.map(style => <SelectItem key={style} value={style}>{style}</SelectItem>)}
                          </ScrollArea></SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="adventureTheme"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Adventure Theme (Optional)</FormLabel>
                        <FormControl>
                          <Textarea placeholder="e.g., Grim horror investigation, High-fantasy epic" {...field} />
                        </FormControl>
                        <FormDescription>Helps AI tailor the treasure thematically.</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="submit" disabled={isLoading} className="w-full">
                    {isLoading ? <LoadingSpinner /> : <><Sparkles className="mr-2 h-4 w-4" /> Generate Treasure Candidate</>}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>

          {projectTreasures.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Project Treasures ({projectTreasures.length})</CardTitle>
                <CardDescription>Treasures created for "{projectName}". Click to view.</CardDescription>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[200px] pr-3">
                  <div className="space-y-2">
                    {projectTreasures.map(treasure => (
                      <div
                        key={treasure.id}
                        className={`flex items-center justify-between p-2 border rounded-md hover:bg-muted/50 cursor-pointer ${selectedTreasureId === treasure.id ? 'bg-accent/20 border-accent' : ''}`}
                        onClick={() => selectTreasureToDisplay(treasure.id)}
                      >
                        <span className="text-sm truncate pr-2">{treasure.name}</span>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10 shrink-0" onClick={(e) => e.stopPropagation()}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete Treasure?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This will permanently delete "{treasure.name}" from your project. This action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => deleteTreasure(treasure.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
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
            <CardTitle className="text-2xl">Treasure Display</CardTitle>
            <CardDescription>
              {currentlyGeneratedTreasure ? "Newly generated treasure candidate. Add to list or retry." :
                selectedTreasureId ? "Viewing saved treasure. Parameters loaded in form." :
                "Your generated or selected treasure will appear here."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 flex-grow overflow-y-auto">
            {isLoading && (
              <div className="flex flex-col items-center justify-center h-64">
                <LoadingSpinner size={48} />
                <p className="mt-4 text-muted-foreground">Forging your treasure...</p>
              </div>
            )}
            {!isLoading && !treasureToDisplayDetails && (
              <Alert>
                <Gift className="h-4 w-4" />
                <AlertTitle>Ready to Discover Riches?</AlertTitle>
                <AlertDescription>
                  Fill out the treasure parameters and click "Generate Treasure Candidate", or select an existing treasure from the list.
                </AlertDescription>
              </Alert>
            )}
            {!isLoading && treasureToDisplayDetails && (
              <div className="space-y-6 readable-content prose prose-sm prose-invert max-w-none">
                {treasureToDisplayDetails.imageDataUri ? (
                  <div className="mb-6 aspect-square relative w-full max-w-xs mx-auto rounded-lg overflow-hidden shadow-lg border border-accent">
                    <Image
                      src={treasureToDisplayDetails.imageDataUri}
                      alt={`Image of ${treasureToDisplayDetails.name}`}
                      fill
                      style={{ objectFit: 'cover' }}
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      data-ai-hint="treasure item"
                    />
                  </div>
                ) : (
                  selectedTreasureId && ( 
                    <div className="mb-6 aspect-square relative w-full max-w-xs mx-auto rounded-lg overflow-hidden shadow-lg border border-muted bg-muted/30 flex items-center justify-center">
                        <Gift className="h-24 w-24 text-muted-foreground" />
                        <p className="absolute bottom-2 text-xs text-muted-foreground">Image not stored</p>
                    </div>
                  )
                )}
                <div>
                  <h3 className="text-xl font-semibold mb-1">{treasureToDisplayDetails.name}</h3>
                  <p className="whitespace-pre-wrap">{treasureToDisplayDetails.description}</p>
                </div>

                {currentlyGeneratedTreasure && (
                  <div className="flex flex-col sm:flex-row gap-2 mt-4">
                    <Button onClick={handleAddToProject} className="flex-1">
                      <PlusCircle className="mr-2 h-4 w-4" /> Add to Project Treasures
                    </Button>
                    <Button onClick={handleRetryGeneration} variant="outline" className="flex-1">
                      <RotateCcw className="mr-2 h-4 w-4" /> Retry Generation
                    </Button>
                  </div>
                )}
                {selectedTreasureId && !currentlyGeneratedTreasure && (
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

