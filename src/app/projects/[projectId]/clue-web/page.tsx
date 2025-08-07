
'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { PlusCircle, ShieldQuestion, Lightbulb, Link2, LayoutDashboard, ScrollText, Users, Zap, ClipboardList, ArrowRight, Sparkles, Wand2, Brain, Gift, Skull, Swords, ChevronDown, Cpu, Server, Layers, Trash2 } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { generateClueDetails, type GenerateClueDetailsInput } from '@/ai/flows/generate-clue-details';
import type { GenerateQuestOutput } from '@/ai/flows/generate-quest';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import type { ModelConfiguration, ModelConnection, GeneratorPreferences, GeneratorSpecificPreferences, GeneratorId } from '@/app/ai-settings/page';

import ReactFlow, {
  ReactFlowProvider,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  type Node,
  type Edge,
  type OnConnect,
  type Connection,
  MarkerType,
  NodeProps,
} from 'reactflow';
import 'reactflow/dist/style.css';
import ClueNode, { type ClueNodeData } from '@/components/clue-web/ClueNode';

const clueDataSchema = z.object({
  title: z.string().min(1, "Title is required."),
  description: z.string().min(1, "Description is required."),
  conclusion: z.string().optional(),
});

const formSchema = clueDataSchema.extend({
  linkedClues: z.array(z.string()).optional(), // Array of IDs of linked clues for initial linking
});

type ClueFormValues = z.infer<typeof formSchema>;

export type ClueCore = z.infer<typeof clueDataSchema> & { id: string };
export type ClueNodeForReactFlow = Node<ClueNodeData>;
export type ClueEdgeForReactFlow = Edge;


interface Project {
  id: string;
  name: string;
  createdAt: string;
}

interface ClueStarter {
  id: string;
  name: string;
  category: string;
  icon?: React.ElementType;
}

const clueCategories = [
  { name: "Physical Evidence", icon: Wand2, starters: [ { id: "phys-obj", name: "A peculiar object found" }, { id: "phys-trace", name: "Strange tracks or traces" }, { id: "phys-document", name: "A cryptic note or document" }, { id: "phys-marking", name: "An unusual symbol or marking" }] },
  { name: "Testimonies & Information", icon: Users, starters: [ { id: "info-witness", name: "An eyewitness account" }, { id: "info-rumor", name: "A circulating rumor" }, { id: "info-overheard", name: "Information overheard" }, { id: "info-diary", name: "A revealing diary entry" }] },
  { name: "Observations & Deductions", icon: Brain, starters: [ { id: "obs-behavior", name: "Unusual NPC behavior" }, { id: "obs-discrepancy", name: "A notable discrepancy" }, { id: "deduce-pattern", name: "A recurring pattern" }, { id: "deduce-absence", name: "Something conspicuously missing" }] }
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

export default function ProjectClueWebPage() {
  const [nodes, setNodes, onNodesChange] = useNodesState<ClueNodeData>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<ClueEdgeForReactFlow>([]);
  
  const [isClient, setIsClient] = useState(false);
  const { toast } = useToast();
  const params = useParams();
  const projectId = params.projectId as string;
  const [projectName, setProjectName] = useState<string>('');
  const [questContext, setQuestContext] = useState<GenerateClueDetailsInput['questContext']>(undefined);
  const [isLoadingAISuggestions, setIsLoadingAISuggestions] = useState(false);
  
  const [modelConfigurations, setModelConfigurations] = useState<ModelConfiguration[] | null>(null);
  const [userModelConnections, setUserModelConnections] = useState<ModelConnection[] | null>(null);
  const [generatorPreferences, setGeneratorPreferences] = useState<GeneratorPreferences | null>(null);
  const [effectiveConfigDisplay, setEffectiveConfigDisplay] = useState<{ name: string; icon?: JSX.Element; baseModelId?: string; }>({ name: "Loading...", icon: <LoadingSpinner size={16}/> });
  const [pageSelectedAiConfigId, setPageSelectedAiConfigId] = useState<string>('use-effective-default');


  const getLocalStorageKey = (id: string, type: 'nodes' | 'edges') => `questforge-clues-${id}-${type}`;
  const getQuestKey = (id: string) => `questforge-quest-${id}`;

  const onDeleteNode = useCallback((nodeId: string) => {
    setNodes((nds) => nds.filter((node) => node.id !== nodeId));
    setEdges((eds) => eds.filter((edge) => edge.source !== nodeId && edge.target !== nodeId));
    toast({ title: "Clue Deleted", description: "The clue and its connections have been removed.", variant: "destructive" });
  }, [setNodes, setEdges, toast]);

  const nodeTypesMemo = useMemo(() => ({
    clueNode: (props: NodeProps<ClueNodeData>) => <ClueNode {...props} data={{...props.data, onDelete: onDeleteNode}} />
  }), [onDeleteNode]);


  useEffect(() => {
    setIsClient(true);
    if (projectId) {
      const storedProjects = localStorage.getItem('questforge-projects');
      if (storedProjects) {
        const projects: Project[] = JSON.parse(storedProjects);
        const currentProject = projects.find(p => p.id === projectId);
        if (currentProject) { setProjectName(currentProject.name); document.title = `Clue Web - ${currentProject.name} | QuestForge AI`; }
        else { document.title = `Clue Web | QuestForge AI`; }
      }
      const storedNodes = localStorage.getItem(getLocalStorageKey(projectId, 'nodes'));
      if (storedNodes) setNodes(JSON.parse(storedNodes));
      const storedEdges = localStorage.getItem(getLocalStorageKey(projectId, 'edges'));
      if (storedEdges) setEdges(JSON.parse(storedEdges));
      
      const questKey = getQuestKey(projectId);
      const storedQuest = localStorage.getItem(questKey);
      if (storedQuest) {
        const parsedQuest: GenerateQuestOutput & {genre?: string; settingStyle?: string} = JSON.parse(storedQuest);
        setQuestContext({ genre: parsedQuest.genre, settingStyle: parsedQuest.settingStyle, summary: parsedQuest.summary });
      }
      
      const storedConfigsData = localStorage.getItem('questforge-model-configurations');
      if (storedConfigsData) setModelConfigurations(JSON.parse(storedConfigsData)); else setModelConfigurations([]);
      const storedConnectionsData = localStorage.getItem('questforge-model-connections');
      if (storedConnectionsData) setUserModelConnections(JSON.parse(storedConnectionsData)); else setUserModelConnections([]);
      const storedGeneratorPrefsData = localStorage.getItem('questforge-generator-preferences');
      if (storedGeneratorPrefsData) setGeneratorPreferences(JSON.parse(storedGeneratorPrefsData)); else setGeneratorPreferences({ globalDefaultAiConfigId: 'use-genkit-default' });
    } else {
      document.title = `Clue Web | QuestForge AI`;
    }
  }, [projectId, setNodes, setEdges]);

  useEffect(() => {
    if (isClient && projectId) {
      localStorage.setItem(getLocalStorageKey(projectId, 'nodes'), JSON.stringify(nodes));
    }
  }, [nodes, isClient, projectId]);

  useEffect(() => {
    if (isClient && projectId) {
      localStorage.setItem(getLocalStorageKey(projectId, 'edges'), JSON.stringify(edges));
    }
  }, [edges, isClient, projectId]);
  
  useEffect(() => {
    if (isClient && modelConfigurations !== null && userModelConnections !== null && generatorPreferences !== null) {
      const allConns = [ staticConnectedProvider as ModelConnection, ...(userModelConnections || []) ];
      setEffectiveConfigDisplay(getEffectiveAiConfigDisplay('ClueWebBuilder', generatorPreferences, modelConfigurations, allConns));
    }
  }, [isClient, modelConfigurations, userModelConnections, generatorPreferences]);

  const form = useForm<ClueFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { title: '', description: '', linkedClues: [], conclusion: '' },
  });

  const onConnect: OnConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge({ ...params, type: 'smoothstep', animated: true, markerEnd: { type: MarkerType.ArrowClosed } }, eds)),
    [setEdges]
  );

  const handleStarterClick = async (starter: {name: string, category: string}) => {
    setIsLoadingAISuggestions(true);
    form.reset({ title: starter.name, description: 'Generating...', conclusion: 'Generating...', linkedClues: [] }); 
    try {
      let modelIdToUse: string | undefined = undefined;
      if (pageSelectedAiConfigId !== 'use-effective-default' && modelConfigurations) {
        const selectedConfig = modelConfigurations.find(mc => mc.id === pageSelectedAiConfigId);
        modelIdToUse = selectedConfig?.baseModelId;
      } else if (effectiveConfigDisplay.baseModelId) {
        modelIdToUse = effectiveConfigDisplay.baseModelId;
      }

      const input: GenerateClueDetailsInput = {
        clueStarterText: starter.name,
        clueCategory: starter.category,
        questContext: questContext,
        existingClues: nodes.map(n => ({ id: n.id, title: (n.data as ClueNodeData).title })),
        modelId: modelIdToUse,
      };
      const result = await generateClueDetails(input);
      form.setValue('title', result.generatedTitle);
      form.setValue('description', result.generatedDescription);
      form.setValue('conclusion', result.suggestedConclusion || '');
      form.setValue('linkedClues', result.suggestedLinkedClueIDs || []);
      toast({ title: "AI Suggestions Populated", description: "Review and edit the clue details in the form." });
    } catch (error) {
      console.error("Error generating clue details:", error);
      toast({ title: "AI Error", description: "Could not get AI suggestions. Please try manual entry.", variant: "destructive" });
      form.setValue('description', 'Error generating. Please enter manually.');
      form.setValue('conclusion', '');
    }
    setIsLoadingAISuggestions(false);
  };

  function onSubmit(data: ClueFormValues) {
    const newClueId = Date.now().toString();
    const newNode: ClueNodeForReactFlow = {
      id: newClueId,
      type: 'clueNode',
      position: { x: Math.random() * 400, y: Math.random() * 200 + 50 }, 
      data: {
        id: newClueId, 
        title: data.title,
        description: data.description,
        conclusion: data.conclusion,
        onDelete: onDeleteNode,
      },
    };
    setNodes((nds) => nds.concat(newNode));

    if (data.linkedClues && data.linkedClues.length > 0) {
      const newEdges = data.linkedClues.map(targetId => ({
        id: `e-${newClueId}-${targetId}-${Math.random()}`, 
        source: newClueId,
        target: targetId,
        type: 'smoothstep',
        animated: true,
        markerEnd: { type: MarkerType.ArrowClosed },
      }));
      setEdges((eds) => eds.concat(newEdges));
    }

    toast({ title: "Clue Added!", description: `"${data.title}" has been added to your clue web for project ${projectName}.` });
    form.reset(); 
  }
  
  const clearForm = () => {
    form.reset({ title: '', description: '', linkedClues: [], conclusion: '' });
    toast({ title: "Form Cleared", description: "Ready for new manual clue entry."});
  }

  if (!isClient) {
    return ( <div className="flex justify-center items-center h-full"><ShieldQuestion className="h-16 w-16 animate-pulse text-primary" /></div> );
  }

  const allNodesForSelect = nodes.map(n => ({ id: n.id, title: (n.data as ClueNodeData).title }));
  const allAvailableConnections = userModelConnections ? [staticConnectedProvider as ModelConnection, ...userModelConnections] : [staticConnectedProvider as ModelConnection];

  return (
    <div className="container mx-auto py-8 space-y-8">
      <Card className="shadow-xl">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <ShieldQuestion className="h-8 w-8 text-primary" />
              <div>
                  <CardTitle className="text-3xl">Lore & Clue Web Builder</CardTitle>
                  {projectName && <CardDescription className="text-lg">For Project: {projectName}</CardDescription>}
              </div>
            </div>
            <Link href={`/projects/${projectId}/dashboard`} passHref legacyBehavior>
                <Button variant="outline" size="sm" className="group shrink-0"><LayoutDashboard className="mr-2 h-4 w-4"/> Back to Project Dashboard</Button>
            </Link>
          </div>
          <CardDescription className="pt-2">Organize your investigation. Use AI to spark ideas, add clues manually, and drag to connect them on the canvas.</CardDescription>
        </CardHeader>
        <CardContent>
          <Card className="mb-6 border-accent/50 bg-accent/10">
            <CardHeader className="pb-2 pt-4"><CardTitle className="text-lg flex items-center gap-2"><Brain className="h-5 w-5 text-accent"/>AI Model Configuration</CardTitle></CardHeader>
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

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
        <div className="md:col-span-1 space-y-6">
            <Card>
                <CardHeader><CardTitle className="text-xl flex items-center gap-2"><Sparkles className="h-5 w-5 text-accent" /> AI Clue Assistant</CardTitle><CardDescription>Select a category and starter for AI suggestions.</CardDescription></CardHeader>
                <CardContent>
                    <Accordion type="single" collapsible className="w-full">
                        {clueCategories.map(category => (
                            <AccordionItem value={category.name} key={category.name}>
                                <AccordionTrigger><div className="flex items-center gap-2">{category.icon && <category.icon className="h-4 w-4" />}{category.name}</div></AccordionTrigger>
                                <AccordionContent className="space-y-2 pt-2">
                                    {category.starters.map(starter => (
                                        <Button key={starter.id} variant="outline" size="sm" className="w-full justify-start text-left h-auto py-1.5 px-2" onClick={() => handleStarterClick(starter)} disabled={isLoadingAISuggestions}>{starter.name}</Button>
                                    ))}
                                </AccordionContent>
                            </AccordionItem>
                        ))}
                    </Accordion>
                    {isLoadingAISuggestions && (<div className="mt-4 flex items-center justify-center text-muted-foreground"><LoadingSpinner size={16} /><span className="ml-2">Generating...</span></div>)}
                </CardContent>
            </Card>

            <Card>
            <CardHeader><CardTitle className="text-xl">Add / Edit Clue</CardTitle><CardDescription>Fill details, using AI suggestions or your own text.</CardDescription></CardHeader>
            <CardContent>
                <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <FormField control={form.control} name="title" render={({ field }) => (<FormItem><FormLabel>Clue Title</FormLabel><FormControl><Input placeholder="e.g., Bloodstained Dagger" {...field} disabled={isLoadingAISuggestions} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name="description" render={({ field }) => (<FormItem><FormLabel>Description</FormLabel><FormControl><Textarea placeholder="Details about the clue..." className="resize-y min-h-[100px]" {...field} disabled={isLoadingAISuggestions} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name="conclusion" render={({ field }) => (<FormItem><FormLabel>Leads To / Conclusion</FormLabel><FormControl><Input placeholder="e.g., The old mill" {...field} disabled={isLoadingAISuggestions}/></FormControl><FormDescription>What this clue points towards.</FormDescription><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name="linkedClues" render={({ field }) => (
                        <FormItem>
                        <FormLabel>Initial Linked Clues (Optional)</FormLabel>
                        <Select disabled={isLoadingAISuggestions || allNodesForSelect.length === 0} onValueChange={(value) => { const currentLinks = field.value || []; if (value && !currentLinks.includes(value)) { field.onChange([...currentLinks, value]); }}}>
                            <FormControl><SelectTrigger><SelectValue placeholder={allNodesForSelect.length === 0 ? "No other clues to link" : "Link to another clue..."} /></SelectTrigger></FormControl>
                            <SelectContent>
                            {allNodesForSelect.filter(n => !(field.value || []).includes(n.id)).map(clueNode => (<SelectItem key={clueNode.id} value={clueNode.id}>{clueNode.title}</SelectItem>))}
                            </SelectContent>
                        </Select>
                        {field.value && field.value.length > 0 && (
                            <div className="mt-2 space-x-1 flex flex-wrap gap-1">
                            {field.value.map(linkId => { const linkedClue = allNodesForSelect.find(c => c.id === linkId);
                                return linkedClue ? (<Badge key={linkId} variant="secondary" className="flex items-center">{linkedClue.title}<button type="button" onClick={() => field.onChange(field.value?.filter(id => id !== linkId))} className="ml-1.5 text-xs text-destructive-foreground hover:text-destructive disabled:opacity-50" disabled={isLoadingAISuggestions}>&times;</button></Badge>) : null;
                            })}</div>
                        )}
                        <FormDescription>Select clues this one connects to. More links can be added visually on the canvas.</FormDescription><FormMessage />
                        </FormItem>
                    )}/>
                    <div className="flex space-x-2">
                        <Button type="submit" className="flex-1" disabled={isLoadingAISuggestions}><PlusCircle className="mr-2 h-4 w-4" /> Add Clue to Web</Button>
                        <Button type="button" variant="outline" onClick={clearForm} disabled={isLoadingAISuggestions}>Clear</Button>
                    </div>
                </form>
                </Form>
            </CardContent>
            </Card>
        </div>
        
        <Card className="md:col-span-2">
          <CardHeader><CardTitle className="text-2xl">Clue Web Canvas</CardTitle><CardDescription>Drag clues to arrange them. Drag from one clue's handle to another to connect.</CardDescription></CardHeader>
          <CardContent className="h-[700px] w-full border rounded-md relative">
            {nodes.length === 0 ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-muted-foreground p-4">
                <Lightbulb className="h-16 w-16 mb-4" />
                <p className="text-lg font-semibold">Your Clue Web is Empty</p>
                <p>Add clues using the form on the left to start building your mystery. Once added, clues will appear here and you can drag them around and connect them.</p>
              </div>
            ) : (
              <ReactFlowProvider>
                <ReactFlow
                  nodes={nodes}
                  edges={edges}
                  onNodesChange={onNodesChange}
                  onEdgesChange={onEdgesChange}
                  onConnect={onConnect}
                  nodeTypes={nodeTypesMemo}
                  fitView
                  fitViewOptions={{ padding: 0.2 }}
                  className="bg-background"
                  deleteKeyCode={['Backspace', 'Delete']}
                  onNodesDelete={(deletedNodes) => deletedNodes.forEach(node => onDeleteNode(node.id))}
                >
                  <Controls />
                  <Background gap={16} color="hsl(var(--border))" />
                </ReactFlow>
              </ReactFlowProvider>
            )}
          </CardContent>
        </Card>
      </div>

      <Separator />
      <Card>
        <CardHeader><CardTitle className="text-xl">Next Steps & Navigation</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            <Link href={`/projects/${projectId}/quest-generator`} passHref legacyBehavior><Button variant="outline" className="w-full group text-sm"><ScrollText className="mr-2 h-4 w-4"/> Quest Design Studio <ArrowRight className="ml-auto h-4 w-4 group-hover:translate-x-1 transition-transform" /></Button></Link>
            <Link href={`/projects/${projectId}/npc-generator`} passHref legacyBehavior><Button variant="outline" className="w-full group text-sm"><Users className="mr-2 h-4 w-4"/> NPC Generator <ArrowRight className="ml-auto h-4 w-4 group-hover:translate-x-1 transition-transform" /></Button></Link>
            <Link href={`/projects/${projectId}/monster-generator`} passHref legacyBehavior><Button variant="outline" className="w-full group text-sm"><Skull className="mr-2 h-4 w-4"/> Monster Generator <ArrowRight className="ml-auto h-4 w-4 group-hover:translate-x-1 transition-transform" /></Button></Link>
            <Link href={`/projects/${projectId}/encounter-builder`} passHref legacyBehavior><Button variant="outline" className="w-full group text-sm"><Swords className="mr-2 h-4 w-4"/> Story Encounter Builder <ArrowRight className="ml-auto h-4 w-4 group-hover:translate-x-1 transition-transform" /></Button></Link>
            <Link href={`/projects/${projectId}/sirr-implementor`} passHref legacyBehavior><Button variant="outline" className="w-full group text-sm"><Zap className="mr-2 h-4 w-4"/> S.I.R.R. Implementor <ArrowRight className="ml-auto h-4 w-4 group-hover:translate-x-1 transition-transform" /></Button></Link>
            <Link href={`/projects/${projectId}/treasure-generator`} passHref legacyBehavior><Button variant="outline" className="w-full group text-sm"><Gift className="mr-2 h-4 w-4"/> Treasure Generator <ArrowRight className="ml-auto h-4 w-4 group-hover:translate-x-1 transition-transform" /></Button></Link>
            <Link href={`/projects/${projectId}/summary`} passHref legacyBehavior><Button variant="outline" className="w-full group text-sm"><ClipboardList className="mr-2 h-4 w-4"/> Project Summary <ArrowRight className="ml-auto h-4 w-4 group-hover:translate-x-1 transition-transform" /></Button></Link>
        </CardContent>
      </Card>
    </div>
  );
}

