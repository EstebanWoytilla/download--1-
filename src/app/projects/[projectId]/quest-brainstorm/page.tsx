
'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { collaborateQuestIdea, type CollaborateQuestIdeaInput, type CollaborateQuestIdeaOutput, type ChatMessage } from '@/ai/flows/collaborate-quest-idea';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { BotMessageSquare, Send, User, FileText, Lightbulb, Brain, ChevronDown, LayoutDashboard, Cpu, Server, Layers, Network } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import ReactMarkdown from 'react-markdown';
import Link from 'next/link';
import type { ModelConfiguration, ModelConnection, GeneratorPreferences, GeneratorSpecificPreferences, GeneratorId } from '@/app/ai-settings/page';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';


interface Project {
  id: string;
  name: string;
  createdAt: string;
}

// Duplicating minimal generatorTools structure here for default prompt fallback
const generatorToolsForDefaults = [
  { 
    id: 'QuestBrainstormChat', 
    name: 'Quest Brainstorm Chat', 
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
];

// Helper Icon Components (copied from ai-settings/page.tsx for consistency)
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
): { name: string; icon?: JSX.Element; baseModelId?: string } => {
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


export default function QuestBrainstormPage() {
  const params = useParams();
  const projectId = params.projectId as string;
  const { toast } = useToast();

  const [isClient, setIsClient] = useState(false);
  const [projectName, setProjectName] = useState<string>('');
  
  const [initialIdea, setInitialIdea] = useState<string>('');
  const [conversation, setConversation] = useState<ChatMessage[]>([]);
  const [currentUserMessage, setCurrentUserMessage] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  
  const [modelConfigurations, setModelConfigurations] = useState<ModelConfiguration[] | null>(null);
  const [userModelConnections, setUserModelConnections] = useState<ModelConnection[] | null>(null);
  const [generatorPreferences, setGeneratorPreferences] = useState<GeneratorPreferences | null>(null);
  const [effectiveConfigDisplay, setEffectiveConfigDisplay] = useState<{ name: string; icon?: JSX.Element; baseModelId?: string; }>({ name: "Loading...", icon: <LoadingSpinner size={16}/> });
  const [pageSelectedAiConfigId, setPageSelectedAiConfigId] = useState<string>('use-effective-default');


  const chatContainerRef = useRef<HTMLDivElement>(null);

  const getLocalStorageKey = (id: string, type: 'idea' | 'conversation') => `questforge-brainstorm-${id}-${type}`;

  useEffect(() => {
    setIsClient(true);
    if (projectId) {
      const storedProjects = localStorage.getItem('questforge-projects');
      if (storedProjects) {
        const projects: Project[] = JSON.parse(storedProjects);
        const currentProject = projects.find(p => p.id === projectId);
        if (currentProject) {
          setProjectName(currentProject.name);
          document.title = `Quest Brainstorm - ${currentProject.name} | QuestForge AI`;
        } else {
          document.title = `Quest Brainstorm | QuestForge AI`;
        }
      }

      const storedIdea = localStorage.getItem(getLocalStorageKey(projectId, 'idea'));
      if (storedIdea) setInitialIdea(JSON.parse(storedIdea));
      
      const storedConversation = localStorage.getItem(getLocalStorageKey(projectId, 'conversation'));
      if (storedConversation) setConversation(JSON.parse(storedConversation));

      const storedConfigsData = localStorage.getItem('questforge-model-configurations');
      if (storedConfigsData) setModelConfigurations(JSON.parse(storedConfigsData)); else setModelConfigurations([]);
      
      const storedConnectionsData = localStorage.getItem('questforge-model-connections');
      if (storedConnectionsData) setUserModelConnections(JSON.parse(storedConnectionsData)); else setUserModelConnections([]);
      
      const storedGeneratorPrefsData = localStorage.getItem('questforge-generator-preferences');
      if (storedGeneratorPrefsData) {
        try {
          setGeneratorPreferences(JSON.parse(storedGeneratorPrefsData));
        } catch (e) {
          console.error("Error parsing generator preferences from localStorage", e);
          setGeneratorPreferences({} as GeneratorPreferences); 
        }
      } else {
        setGeneratorPreferences({} as GeneratorPreferences); 
      }

    } else {
      document.title = `Quest Brainstorm | QuestForge AI`;
    }
  }, [projectId]);

  useEffect(() => {
    if (isClient && projectId) {
      localStorage.setItem(getLocalStorageKey(projectId, 'idea'), JSON.stringify(initialIdea));
    }
  }, [initialIdea, isClient, projectId]);

  useEffect(() => {
    if (isClient && projectId) {
      localStorage.setItem(getLocalStorageKey(projectId, 'conversation'), JSON.stringify(conversation));
    }
     if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [conversation, isClient, projectId]);
  
  useEffect(() => {
    if (isClient && modelConfigurations !== null && userModelConnections !== null && generatorPreferences !== null) {
      const allConns = [
        staticConnectedProvider as ModelConnection,
        ...(userModelConnections || [])
      ];
      setEffectiveConfigDisplay(getEffectiveAiConfigDisplay('QuestBrainstormChat', generatorPreferences, modelConfigurations, allConns));
    }
  }, [isClient, modelConfigurations, userModelConnections, generatorPreferences]);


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
    setIsLoading(true);

    let systemPromptToUse: string | undefined = undefined;
    if (generatorPreferences) {
        const toolPref = generatorPreferences['QuestBrainstormChat' as GeneratorId] as GeneratorSpecificPreferences | undefined;
        systemPromptToUse = toolPref?.customSystemPrompt;
    }
    if (systemPromptToUse === undefined) { 
        systemPromptToUse = generatorToolsForDefaults.find(t => t.id === 'QuestBrainstormChat')?.defaultPrompt;
    }
    
    let modelIdToUse: string | undefined = undefined;
    if (pageSelectedAiConfigId !== 'use-effective-default' && modelConfigurations) {
        const selectedConfig = modelConfigurations.find(mc => mc.id === pageSelectedAiConfigId);
        modelIdToUse = selectedConfig?.baseModelId;
    } else if (effectiveConfigDisplay.baseModelId) {
        modelIdToUse = effectiveConfigDisplay.baseModelId;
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


    try {
      const input: CollaborateQuestIdeaInput = {
        initialIdea: initialIdea.trim() || "The user hasn't specified an initial overarching idea yet, please help them define one or respond to their immediate query.",
        conversationHistory: [...conversation, userMsg], // Send the updated history
        currentUserMessage: userMsg.content,
        customSystemPrompt: systemPromptToUse,
        modelId: modelIdToUse,
        maxOutputTokens: maxTokens,
      };
      const result = await collaborateQuestIdea(input);
      const aiMsg: ChatMessage = { role: 'model', content: result.aiResponse };
      setConversation(prev => [...prev, aiMsg]);
    } catch (error) {
      console.error("Error collaborating on quest idea:", error);
      toast({
        title: "Error",
        description: "Could not get AI response. Please try again.",
        variant: "destructive",
      });
      setConversation(prev => [...prev, {role: 'model', content: "Sorry, I encountered an error. Please try again."}]);
    }
    setIsLoading(false);
  };

  if (!isClient) {
    return (
      <div className="flex justify-center items-center h-full">
        <BotMessageSquare className="h-16 w-16 animate-pulse text-primary" />
      </div>
    );
  }
  
  const allAvailableConnections = userModelConnections ? [staticConnectedProvider as ModelConnection, ...userModelConnections] : [staticConnectedProvider as ModelConnection];


  return (
    <div className="container mx-auto py-8 flex flex-col h-[calc(100vh-4rem-3.5rem)]"> {/* Adjust height for header */}
      <Card className="mb-6 shadow-xl">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <BotMessageSquare className="h-8 w-8 text-primary" />
              <div>
                <CardTitle className="text-3xl">AI Quest Collaborator</CardTitle>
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
            Brainstorm and develop your quest ideas with an AI partner. Start by outlining your core concept below, then chat with the AI to refine it.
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
                       toast({ title: "AI Config Selected", description: `Using "${selectedConfig?.customName || value}" for the next chat interaction on this page.`});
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
                Select an AI model configuration for this chat session. This choice is temporary and applies only to this page.
              </p>
            </CardContent>
          </Card>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 flex-grow min-h-0">
        <Card className="md:col-span-1 flex flex-col">
          <CardHeader>
            <CardTitle>Initial Quest Idea</CardTitle>
            <CardDescription>Describe your starting concept. This will be the foundation for your chat with the AI.</CardDescription>
          </CardHeader>
          <CardContent className="flex-grow flex flex-col">
            <Textarea
              placeholder="e.g., A mysterious plague is affecting a remote village, and the local healer has vanished..."
              value={initialIdea}
              onChange={(e) => setInitialIdea(e.target.value)}
              className="resize-y min-h-[200px] flex-grow"
              disabled={isLoading && conversation.length > 0}
            />
            <p className="text-xs text-muted-foreground mt-2">
              You can refine this idea as you chat with the AI.
            </p>
          </CardContent>
        </Card>

        <Card className="md:col-span-2 flex flex-col h-full">
          <CardHeader>
            <CardTitle>Collaboration Chat</CardTitle>
            <CardDescription>Talk to the AI to flesh out your quest.</CardDescription>
          </CardHeader>
          <CardContent className="flex-grow flex flex-col min-h-0 space-y-4">
            <ScrollArea className="flex-grow border rounded-md p-4 bg-muted/20" ref={chatContainerRef}>
              {conversation.length === 0 && !isLoading && (
                <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                  <Lightbulb className="h-12 w-12 mb-4" />
                  <p>Your chat with the AI will appear here.</p>
                  <p>Type your initial idea and then send your first message!</p>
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
              {isLoading && conversation.length > 0 && (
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
            <div className="flex items-center gap-2 pt-2">
              <Input
                type="text"
                placeholder="Ask questions, request details, or suggest changes..."
                value={currentUserMessage}
                onChange={(e) => setCurrentUserMessage(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && !isLoading && handleSendMessage()}
                disabled={isLoading}
                className="flex-grow"
              />
              <Button onClick={handleSendMessage} disabled={isLoading}>
                {isLoading ? <LoadingSpinner size={18} /> : <Send className="h-4 w-4" />}
                <span className="ml-2 hidden sm:inline">Send</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
