
'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollText, Users, Network, ClipboardList, Info, Zap, ListOrdered, LayoutDashboard, FileText, Gift, Skull, Eye, BookOpen, LanguagesIcon, ShieldBan, ShieldOff, ShieldHalf, WandSparkles, Swords, CheckCircle, XCircle, ArrowRight, Briefcase, Layers, UploadCloud } from "lucide-react";
import { Separator } from '@/components/ui/separator';
import type { GenerateQuestOutput } from '@/ai/flows/generate-quest';
import type { GenerateFullAdventureOutput } from '@/ai/flows/generate-full-adventure';
import type { DisplayTreasureOutput as TreasureData } from '../treasure-generator/page'; 
import Image from 'next/image';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import ReactMarkdown from 'react-markdown';
import type { StoryEncounter } from '../story-encounter-builder/page'; 
import type { DisplayMonsterConceptOutput as MonsterData } from '../monster-generator/page';
import type { DisplayNpcOutput } from '../npc-generator/page';
import type { ClueCore as ProjectClue } from '../clue-web/page.tsx';
import { useToast } from '@/hooks/use-toast';
import { initiateFoundryExport } from '@/lib/foundry-export';
import { weaveStoryFlow, type WeaveStoryInput } from '@/ai/flows/weave-story-flow'; 
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';


interface Project {
  id: string;
  name: string;
  createdAt: string;
  projectType?: 'Side Quest' | 'Main Quest' | 'Campaign Arc';
  actTitle?: string;
  campaignName?: string;
  actOrder?: number;
}

interface SirrBeat {
  id: string;
  sirrType: 'Shift' | 'Impose' | 'Raise' | 'Resolve';
  templateTitle: string;
  selectedElementText: string;
  generatedScenarioText: string;
}

const sirrColorsSummary: Record<SirrBeat['sirrType'], string> = {
  Shift: 'bg-blue-500',
  Impose: 'bg-red-500',
  Raise: 'bg-yellow-500 text-slate-800',
  Resolve: 'bg-green-500',
};

type ExtendedGenerateQuestOutput = GenerateQuestOutput & { 
    sirrEncounterFlowDetails?: string;
    projectTypeForContext?: Project['projectType'];
};

const parseCRSummary = (crString: string | undefined): number => {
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

const calculateCRPlaceholdersSummary = (description: string | undefined, crString: string | undefined): string => {
  const desc = description || '';
  if (!crString) return desc;
  const cr = parseCRSummary(crString);
  if (isNaN(cr)) return desc;
  
  let result = desc;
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


export default function ProjectSummaryPage() {
  const params = useParams();
  const projectId = params.projectId as string;
  const [isClient, setIsClient] = useState(false);
  const { toast } = useToast();
  
  const [project, setProject] = useState<Project | null>(null);
  const [generatedQuest, setGeneratedQuest] = useState<ExtendedGenerateQuestOutput | null>(null);
  const [projectNpcs, setProjectNpcs] = useState<DisplayNpcOutput[]>([]);
  const [projectClues, setProjectClues] = useState<ProjectClue[]>([]);
  const [sirrBeats, setSirrBeats] = useState<SirrBeat[]>([]);
  const [fullAdventureOutput, setFullAdventureOutput] = useState<GenerateFullAdventureOutput | null>(null);
  const [projectTreasures, setProjectTreasures] = useState<TreasureData[]>([]);
  const [projectMonsters, setProjectMonsters] = useState<MonsterData[]>([]);
  const [storyEncounters, setStoryEncounters] = useState<StoryEncounter[]>([]);
  const [isWeavingStory, setIsWeavingStory] = useState(false);


  useEffect(() => {
    setIsClient(true);
    if (projectId) {
      const storedProjects = localStorage.getItem('questforge-projects');
      if (storedProjects) {
        const projectsList: Project[] = JSON.parse(storedProjects);
        const currentProject = projectsList.find(p => p.id === projectId);
        if (currentProject) {
          setProject(currentProject);
          let title = `Summary - ${currentProject.name} | QuestForge AI`;
          if (currentProject.actTitle && currentProject.campaignName && typeof currentProject.actOrder === 'number') {
             title = `Summary - Act ${currentProject.actOrder}: ${currentProject.actTitle} (${currentProject.campaignName}) | QuestForge AI`;
          } else if (currentProject.projectType === 'Campaign Arc') {
             title = `Summary - Campaign Arc: ${currentProject.name} | QuestForge AI`;
          }
          document.title = title;
        } else {
           document.title = `Project Summary | QuestForge AI`;
        }
      } else {
        document.title = `Project Summary | QuestForge AI`;
      }

      const questKey = `questforge-quest-${projectId}`;
      const storedQuest = localStorage.getItem(questKey);
      if (storedQuest) setGeneratedQuest(JSON.parse(storedQuest));

      const npcsKey = `questforge-npcs-${projectId}`;
      const storedNpcs = localStorage.getItem(npcsKey);
      if (storedNpcs) setProjectNpcs(JSON.parse(storedNpcs));

      const cluesNodesKey = `questforge-clues-${projectId}-nodes`; 
      const storedClueNodes = localStorage.getItem(cluesNodesKey);
      if (storedClueNodes) {
        const parsedNodes: { id: string; data: Omit<ProjectClue, 'id'> }[] = JSON.parse(storedClueNodes);
        setProjectClues(parsedNodes.map(node => ({ id: node.id, ...node.data })));
      }


      const beatsKey = `questforge-encounter-beats-${projectId}`; 
      const storedSirrBeats = localStorage.getItem(beatsKey);
      if (storedSirrBeats) setSirrBeats(JSON.parse(storedSirrBeats));
      
      const fullAdventureKey = `questforge-full-adventure-${projectId}`;
      const storedFullAdventure = localStorage.getItem(fullAdventureKey);
      if (storedFullAdventure) setFullAdventureOutput(JSON.parse(storedFullAdventure));
      
      const treasuresKey = `questforge-treasures-${projectId}`;
      const storedTreasures = localStorage.getItem(treasuresKey);
      if (storedTreasures) setProjectTreasures(JSON.parse(storedTreasures));

      const monstersKey = `questforge-monsters-${projectId}`;
      const storedMonstersData = localStorage.getItem(monstersKey);
      if (storedMonstersData) {
        try {
          const parsedMonstersFromStorage: any[] = JSON.parse(storedMonstersData);
          const validMonsters: MonsterData[] = [];

          for (const m of parsedMonstersFromStorage) {
            if (m && m.generationInput && typeof m.generationInput.challengeRating === 'string') {
              const cr = m.generationInput.challengeRating;
              validMonsters.push({
                id: m.id || Date.now().toString() + Math.random(),
                name: m.name || 'Unnamed Monster',
                description: m.description || '',
                keyTraits: m.keyTraits || [],
                generationInput: m.generationInput,
                imageDataUri: m.imageDataUri,
                editableAC: m.editableAC,
                editableHP: m.editableHP,
                editableAttackBonus: m.editableAttackBonus,
                editableDamagePerRound: m.editableDamagePerRound, // Corrected from editableSaveDC
                editableSaveDC: m.editableSaveDC,
                senses: m.senses || [],
                languages: m.languages || [],
                damageVulnerabilities: m.damageVulnerabilities || [],
                damageResistances: m.damageResistances || [],
                damageImmunities: m.damageImmunities || [],
                conditionImmunities: m.conditionImmunities || [],
                appliedTraits: (m.appliedTraits || []).map((t: any) => ({ ...t, originalDescription: t.originalDescription || '', calculatedDescription: calculateCRPlaceholdersSummary(t.originalDescription, cr) })),
                templateSpecificPowers: (m.templateSpecificPowers || []).map((p: any) => ({ ...p, originalDescription: p.originalDescription || '', selected: p.selected || false, calculatedDescription: calculateCRPlaceholdersSummary(p.originalDescription, cr) })),
                selectedCommonPowers: (m.selectedCommonPowers || []).map((p: any) => ({ ...p, id: p.id || '', name: p.name || '', originalDescription: p.originalDescription || '', calculatedDescription: calculateCRPlaceholdersSummary(p.originalDescription, cr) })),
                selectedThemedPowers: (m.selectedThemedPowers || []).map((p: any) => ({ ...p, id: p.id || '', name: p.name || '', originalDescription: p.originalDescription || '', selected: p.selected || false, theme: p.theme || 'Unknown', calculatedDescription: calculateCRPlaceholdersSummary(p.originalDescription, cr) })),
              });
            } else {
              console.warn("Skipping malformed monster data from localStorage:", m);
            }
          }
          setProjectMonsters(validMonsters);
        } catch (e) {
          console.error("Failed to parse monsters from localStorage or data was malformed:", e);
          setProjectMonsters([]);
        }
      }


      const storyEncountersKey = `questforge-story-encounters-${projectId}`;
      const storedStoryEncounters = localStorage.getItem(storyEncountersKey);
      if (storedStoryEncounters) setStoryEncounters(JSON.parse(storedStoryEncounters));

    }
  }, [projectId]);

  const handleFoundryExportClick = () => {
    if (projectId) {
      const result = initiateFoundryExport(projectId);
      toast({
          title: "Foundry VTT Export",
          description: result.message,
          duration: 7000, // Increased duration for longer message
      });
      if (result.data) {
        console.log("Simulated Foundry Export Data:", result.data);
      }
    }
  };
  
  const handleStoryWeaveClick = async () => {
    if (!project) {
      toast({ title: "Error", description: "Project details not loaded.", variant: "destructive"});
      return;
    }
    setIsWeavingStory(true);
    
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
      const input: WeaveStoryInput = {
        projectId: project.id,
        projectName: project.name,
        maxOutputTokens: maxTokens,
      };
      const result = await weaveStoryFlow(input);
      toast({
        title: "Story Weave AI Responded",
        description: result.wovenStoryPlaceholder,
        duration: 7000,
      });
    } catch (error) {
      console.error("Error calling Story Weave flow:", error);
      toast({
        title: "Story Weave Error",
        description: "Could not get a response from the Story Weave AI. Please try again.",
        variant: "destructive",
      });
    }
    setIsWeavingStory(false);
  };


  if (!isClient || !project) {
    return (
      <div className="flex justify-center items-center h-screen">
        <ClipboardList className="h-16 w-16 animate-pulse text-primary" />
        <p className="ml-4 text-xl">{isClient && !project && projectId ? "Loading project details..." : "Loading..."}</p>
      </div>
    );
  }

  const renderMonsterDetailsSummary = (monster: MonsterData) => {
    const cr = monster.generationInput?.challengeRating;
    const details = [];
    if (monster.senses?.length) details.push(`Senses: ${monster.senses.join(', ')}`);
    if (monster.languages?.length) details.push(`Languages: ${monster.languages.join(', ')}`);
    if (monster.damageVulnerabilities?.length) details.push(`Vulnerabilities: ${monster.damageVulnerabilities.join(', ')}`);
    if (monster.damageResistances?.length) details.push(`Resistances: ${monster.damageResistances.join(', ')}`);
    if (monster.damageImmunities?.length) details.push(`Damage Immunities: ${monster.damageImmunities.join(', ')}`);
    if (monster.conditionImmunities?.length) details.push(`Condition Immunities: ${monster.conditionImmunities.join(', ')}`);
    
    const allTraitsAndPowers = [
      ...(monster.appliedTraits || []).map(t => ({ ...t, descriptionToDisplay: t.editedDescription ?? calculateCRPlaceholdersSummary(t.originalDescription, cr), type: "Trait" })),
      ...(monster.templateSpecificPowers?.filter(p => p.selected) || []).map(p => ({ ...p, descriptionToDisplay: p.editedDescription ?? calculateCRPlaceholdersSummary(p.originalDescription, cr), type: "Template Power" })),
      ...(monster.selectedCommonPowers || []).map(p => ({ ...p, descriptionToDisplay: p.editedDescription ?? calculateCRPlaceholdersSummary(p.originalDescription, cr), type: "Common Power" })),
      ...(monster.selectedThemedPowers?.filter(p => p.selected) || []).map(p => ({ ...p, descriptionToDisplay: p.editedDescription ?? calculateCRPlaceholdersSummary(p.originalDescription, cr), type: `Themed Power (${p.theme})`}))
    ];

    return (
      <>
        <p className="whitespace-pre-wrap text-xs mb-1">{monster.description}</p>
        {details.length > 0 && <p className="text-xs text-muted-foreground mb-1">{details.join(' | ')}</p>}
        
        {allTraitsAndPowers.length > 0 && (
          <>
            <h5 className="font-semibold text-xs mt-2">Abilities & Traits:</h5>
            <ul className="list-disc list-inside text-xs space-y-0.5">
              {allTraitsAndPowers.map((item, i) => (
                <li key={`${item.name}-${i}`}><strong>{item.name} ({item.type}):</strong> {(item.descriptionToDisplay || "N/A").substring(0, 100)}{(item.descriptionToDisplay || "").length > 100 ? '...' : ''}</li>
              ))}
            </ul>
          </>
        )}
      </>
    );
  };
  
  const projectDisplayName = project.actTitle && project.campaignName && typeof project.actOrder === 'number'
    ? `Act ${project.actOrder}: ${project.actTitle} (Campaign: ${project.campaignName})`
    : project.projectType === 'Campaign Arc'
    ? `Campaign Arc: ${project.name}`
    : `Quest: ${project.name}`;

  const dashboardModules = [
    { name: "Quest Outline", Icon: ScrollText, data: generatedQuest, link: "quest-generator", description: "Basic plot and structure", statusTextFn: (data: any) => data ? "Outline available" : "No outline generated" },
    { name: "Full Adventure Narrative", Icon: FileText, data: fullAdventureOutput, link: "quest-generator", description: "Complete adventure story", statusTextFn: (data: any) => data ? "Narrative generated" : "No full narrative yet" },
    { name: "NPCs", Icon: Users, data: projectNpcs, link: "npc-generator", description: "Key characters & relationships", statusTextFn: (data: any[]) => `${data.length} NPC${data.length !== 1 ? 's' : ''} created` },
    { name: "Monsters", Icon: Skull, data: projectMonsters, link: "monster-generator", description: "Creatures, bosses, minions", statusTextFn: (data: any[]) => `${data.length} monster${data.length !== 1 ? 's' : ''} created` },
    { name: "Story Encounters", Icon: Swords, data: storyEncounters, link: "story-encounter-builder", description: "Combat & story encounters", statusTextFn: (data: any[]) => `${data.length} encounter${data.length !== 1 ? 's' : ''} defined` },
    { name: "S.I.R.R. Implementor", Icon: Zap, data: sirrBeats, link: "sirr-implementor", description: "Dynamic encounter beats", statusTextFn: (data: any[]) => `${data.length} S.I.R.R. beat${data.length !== 1 ? 's' : ''} selected` },
    { name: "Treasures", Icon: Gift, data: projectTreasures, link: "treasure-generator", description: "Magical items, loot, relics", statusTextFn: (data: any[]) => `${data.length} treasure${data.length !== 1 ? 's' : ''} generated` },
    { name: "Clues", Icon: Network, data: projectClues, link: "clue-web", description: "Secrets, puzzles, backstory", statusTextFn: (data: any[]) => `${data.length} clue${data.length !== 1 ? 's' : ''} added` },
  ];


  return (
    <div className="container mx-auto py-8 space-y-8">
      <Card className="shadow-xl">
        <CardHeader>
          <div className="flex items-center gap-3">
            <ClipboardList className="h-8 w-8 text-primary" />
            <div>
              <CardTitle className="text-3xl">Project Summary</CardTitle>
              <CardDescription className="text-lg flex items-center gap-2">
                {project.projectType === 'Campaign Arc' ? <Layers className="h-5 w-5"/> : <Briefcase className="h-5 w-5" />} 
                {projectDisplayName}
              </CardDescription>
            </div>
          </div>
          <CardDescription>An overview of all generated content for this QuestForge.</CardDescription>
        </CardHeader>
        <CardFooter className="flex-col sm:flex-row justify-start items-center gap-2 pt-4 border-t">
            <Link href={`/projects/${projectId}/dashboard`} passHref legacyBehavior>
                <Button variant="outline" className="group w-full sm:w-auto">
                    <LayoutDashboard className="mr-2 h-4 w-4"/> Back to Project Dashboard
                </Button>
            </Link>
            <Button variant="outline" className="group w-full sm:w-auto" onClick={handleFoundryExportClick}>
                <UploadCloud className="mr-2 h-4 w-4" /> Export to Foundry VTT
            </Button>
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
            <CardTitle className="text-2xl">Generator Status Dashboard</CardTitle>
            <CardDescription>Quick overview of each module's content and status.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
            {dashboardModules.map(module => {
                const hasData = Array.isArray(module.data) ? module.data.length > 0 : !!module.data;
                const statusText = module.statusTextFn(module.data || []);
                const StatusIcon = hasData ? CheckCircle : XCircle;

                if (module.name === "Full Adventure Narrative" && !fullAdventureOutput && !generatedQuest?.title) return null; 

                return (
                    <Card key={module.name} className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 hover:shadow-md transition-shadow">
                        <div className="flex items-center gap-3 flex-grow">
                            <StatusIcon className={`h-6 w-6 ${hasData ? 'text-green-500' : 'text-destructive'}`} />
                            <div>
                                <h3 className="text-lg font-semibold">{module.name}</h3>
                                <p className="text-xs text-muted-foreground">{module.description}</p>
                                <p className={`text-xs font-medium ${hasData ? 'text-green-600' : 'text-red-600'}`}>
                                    {statusText}
                                </p>
                            </div>
                        </div>
                        <Button asChild variant="outline" size="sm" className="w-full mt-2 sm:w-auto sm:mt-0 shrink-0">
                            <Link href={`/projects/${projectId}/${module.link}`} className="flex items-center">
                                {module.name === "Quest Outline" || module.name === "Full Adventure Narrative" ? "Go to Studio" : "Go to Tool"} 
                                <ArrowRight className="ml-1 h-4 w-4"/>
                            </Link>
                        </Button>
                    </Card>
                );
            })}
        </CardContent>
        <CardFooter className="flex-col items-center gap-4 mt-4 border-t pt-6">
             <Button onClick={handleStoryWeaveClick} className="w-full sm:w-auto group" disabled={isWeavingStory}>
                {isWeavingStory ? <LoadingSpinner /> : <WandSparkles className="mr-2 h-4 w-4"/>}
                Start Story Weave
            </Button>
             <p className="text-xs text-muted-foreground text-center">This feature will synthesize all your project data into a full adventure narrative. Ensure all relevant sections above are populated for best results.</p>
        </CardFooter>
      </Card>
      
      {generatedQuest && (
        <Card>
            <CardHeader>
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                <ScrollText className="h-6 w-6 text-accent" />
                <CardTitle className="text-2xl">Quest Outline Details</CardTitle>
                </div>
                <Button asChild variant="outline" size="sm">
                    <Link href={`/projects/${projectId}/quest-generator`}>Edit Outline</Link>
                </Button>
            </div>
            <CardDescription>
                {generatedQuest.projectTypeForContext === 'Campaign Arc' ? `Details for Campaign Arc: ${generatedQuest.title}` : `Details for Quest/Act: ${generatedQuest.title}`}
            </CardDescription>
            </CardHeader>
            <CardContent>
            <div className="space-y-4 prose prose-sm prose-invert max-w-none">
              <h3 className="text-xl font-bold text-primary">{generatedQuest.title}</h3>
              <Separator/>
              <div>
                <h4 className="font-semibold">Summary:</h4>
                <p className="whitespace-pre-wrap">{generatedQuest.summary}</p>
              </div>
              <div>
                <h4 className="font-semibold">Adventure Hooks:</h4>
                <ul className="list-disc pl-5">
                  {generatedQuest.adventureHooks.map((hook, i) => <li key={i}>{hook}</li>)}
                </ul>
              </div>
              <div>
                <h4 className="font-semibold">Possible Complications:</h4>
                <ul className="list-disc pl-5">
                  {generatedQuest.possibleComplications.map((comp, i) => <li key={i}>{comp}</li>)}
                </ul>
              </div>
              {generatedQuest.clues && generatedQuest.clues.length > 0 && (
                 <div>
                    <h4 className="font-semibold">{generatedQuest.projectTypeForContext === 'Campaign Arc' ? "Overarching Mysteries/Plot Points" : "Potential Clues Mentioned:"}</h4>
                    <ul className="list-disc pl-5">
                    {generatedQuest.clues.map((clue, i) => <li key={i}>{clue}</li>)}
                    </ul>
                </div>
              )}
              <div>
                <h4 className="font-semibold">Conclusion:</h4>
                <p className="whitespace-pre-wrap">{generatedQuest.conclusion}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {fullAdventureOutput?.fullAdventureText && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                <FileText className="h-6 w-6 text-accent" />
                <CardTitle className="text-2xl">Full Adventure Narrative</CardTitle>
                </div>
                <Button asChild variant="outline" size="sm">
                    <Link href={`/projects/${projectId}/quest-generator#full-adventure`}>Edit/View in Studio</Link>
                </Button>
            </div>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[300px] pr-3">
              <ReactMarkdown 
                className="prose prose-sm prose-invert max-w-none"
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
      
      {projectNpcs.length > 0 && (
        <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                    <Users className="h-6 w-6 text-accent" />
                    <CardTitle className="text-2xl">NPCs ({projectNpcs.length})</CardTitle>
                    </div>
                    <Button asChild variant="outline" size="sm">
                        <Link href={`/projects/${projectId}/npc-generator`}>Edit NPCs</Link>
                    </Button>
                </div>
            </CardHeader>
            <CardContent>
                <ScrollArea className="h-[400px] pr-3">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {projectNpcs.map(npc => (
                        <Card key={npc.id} className="overflow-hidden">
                        <CardHeader className="p-4 bg-muted/30">
                            <div className="aspect-[4/3] relative w-full rounded-md overflow-hidden mb-2 border border-accent bg-secondary flex items-center justify-center">
                                {npc.portraitDataUri ? (
                                    <Image src={npc.portraitDataUri} alt="NPC Portrait" fill style={{objectFit:"cover"}} data-ai-hint="character portrait" sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" />
                                ) : (
                                    <Users className="h-12 w-12 text-muted-foreground" />
                                )}
                            </div>
                            <CardTitle className="text-lg truncate">
                            {npc.generationInput?.role ? `${npc.generationInput.role}: ` : ''} 
                            {(npc.npcDetails.split('\n')[0] || "NPC").substring(0, 30)}
                            {npc.npcDetails.split('\n')[0].length > 30 ? '...' : ''}
                            </CardTitle>
                            {npc.generationInput?.traits && <CardDescription className="text-xs truncate">Traits: {npc.generationInput.traits}</CardDescription>}
                            {npc.generationInput?.motivation && <CardDescription className="text-xs truncate">Motivation: {npc.generationInput.motivation}</CardDescription>}
                        </CardHeader>
                        <CardContent className="p-4 text-sm">
                            <ScrollArea className="h-24">
                            <p className="whitespace-pre-wrap text-xs">{npc.npcDetails}</p>
                            </ScrollArea>
                        </CardContent>
                        </Card>
                    ))}
                    </div>
                </ScrollArea>
            </CardContent>
        </Card>
      )}
      
      {projectMonsters.length > 0 && (
        <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Skull className="h-6 w-6 text-accent" />
                        <CardTitle className="text-2xl">Monsters ({projectMonsters.length})</CardTitle>
                    </div>
                    <Button asChild variant="outline" size="sm">
                        <Link href={`/projects/${projectId}/monster-generator`}>Edit Monsters</Link>
                    </Button>
                </div>
            </CardHeader>
            <CardContent>
                <ScrollArea className="h-[500px] pr-3">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {projectMonsters.map(monster => (
                        <Card key={monster.id} className="overflow-hidden">
                        <CardHeader className="p-4 bg-muted/30">
                            <CardTitle className="text-lg truncate text-center">{monster.name}</CardTitle>
                            <p className="text-xs text-muted-foreground text-center italic">
                                CR {monster.generationInput?.challengeRating || 'N/A'} {monster.generationInput?.size?.toLowerCase() || ''} {monster.generationInput?.creatureType?.toLowerCase() || ''}, {monster.generationInput?.alignment?.toLowerCase() || ''}
                            </p>
                            {monster.generationInput?.monsterRole && <CardDescription className="text-xs text-center">Role: {monster.generationInput.monsterRole}</CardDescription>}
                            {monster.editableAC && <CardDescription className="text-xs text-center">AC: {monster.editableAC} HP: {monster.editableHP}</CardDescription>}
                        </CardHeader>
                        <CardContent className="p-4 text-sm">
                            <ScrollArea className="h-40">
                            {renderMonsterDetailsSummary(monster)}
                            </ScrollArea>
                        </CardContent>
                        </Card>
                    ))}
                    </div>
                </ScrollArea>
            </CardContent>
        </Card>
      )}

      {storyEncounters.length > 0 && (
           <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Swords className="h-6 w-6 text-accent" />
                        <CardTitle className="text-2xl">Story Encounters ({storyEncounters.length})</CardTitle>
                    </div>
                    <Button asChild variant="outline" size="sm">
                        <Link href={`/projects/${projectId}/story-encounter-builder`}>Edit Encounters</Link>
                    </Button>
                </div>
            </CardHeader>
            <CardContent>
                <ScrollArea className="h-[300px] pr-3">
                    <div className="space-y-3">
                        {storyEncounters.map(encounter => (
                            <Card key={encounter.id} className="p-3">
                                <h4 className="font-semibold text-md">{encounter.name} <Badge variant="outline">{encounter.difficulty}</Badge></h4>
                                <p className="text-xs text-muted-foreground">Environment: {encounter.environment}</p>
                                {encounter.description && <p className="text-xs whitespace-pre-wrap mt-1 mb-1">Overview: {encounter.description}</p>}
                                {encounter.monsterIds.length > 0 && (
                                    <div>
                                        <span className="text-xs font-medium">Monsters: </span>
                                        {encounter.monsterIds.map(monsterId => {
                                            const monster = projectMonsters.find(m => m.id === monsterId);
                                            return monster ? <Badge key={monsterId} variant="secondary" className="mr-1 text-xs">{monster.name}</Badge> : <Badge key={monsterId} variant="destructive" className="mr-1 text-xs">Unknown</Badge>;
                                        })}
                                    </div>
                                )}
                            </Card>
                        ))}
                    </div>
                </ScrollArea>
            </CardContent>
            </Card>
      )}
      
      {sirrBeats.length > 0 && (
        <Card>
          <CardHeader>
             <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                <Zap className="h-6 w-6 text-accent" />
                <CardTitle className="text-2xl">S.I.R.R. Implementor Beats ({sirrBeats.length})</CardTitle>
                </div>
                 <Button asChild variant="outline" size="sm">
                    <Link href={`/projects/${projectId}/sirr-implementor`}>Edit S.I.R.R. Flow</Link>
                </Button>
            </div>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[300px] pr-3">
                <div className="space-y-3">
                    {sirrBeats.map(beat => (
                        <Card key={beat.id} className="p-3 bg-card">
                             <Badge className={`${sirrColorsSummary[beat.sirrType]} text-primary-foreground mb-1`}>{beat.sirrType}</Badge>
                            <h4 className="font-semibold text-md mt-1">{beat.templateTitle} - <span className="text-accent">{beat.selectedElementText}</span></h4>
                            <p className="text-xs text-muted-foreground whitespace-pre-wrap">{beat.generatedScenarioText}</p>
                        </Card>
                    ))}
                </div>
            </ScrollArea>
          </CardContent>
        </Card>
      )}

      {projectTreasures.length > 0 && (
        <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Gift className="h-6 w-6 text-accent" />
                        <CardTitle className="text-2xl">Treasures ({projectTreasures.length})</CardTitle>
                    </div>
                    <Button asChild variant="outline" size="sm">
                        <Link href={`/projects/${projectId}/treasure-generator`}>Edit Treasures</Link>
                    </Button>
                </div>
            </CardHeader>
            <CardContent>
                <ScrollArea className="h-[400px] pr-3">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {projectTreasures.map(treasure => (
                        <Card key={treasure.id} className="overflow-hidden">
                        <CardHeader className="p-4 bg-muted/30">
                            <div className="aspect-square relative w-full max-w-[200px] mx-auto rounded-md overflow-hidden mb-2 border border-accent bg-secondary flex items-center justify-center">
                                {treasure.imageDataUri ? (
                                    <Image src={treasure.imageDataUri} alt={`Image of ${treasure.name}`} fill style={{objectFit:"cover"}} data-ai-hint="treasure item" sizes="(max-width: 768px) 100vw, 200px" />
                                ) : (
                                    <Gift className="h-12 w-12 text-muted-foreground" />
                                )}
                            </div>
                            <CardTitle className="text-lg truncate text-center">{treasure.name}</CardTitle>
                            {treasure.generationInput?.treasureType && <CardDescription className="text-xs text-center">Type: {treasure.generationInput.treasureType}</CardDescription>}
                            {treasure.generationInput?.rarityHint && treasure.generationInput.rarityHint !== 'Not Applicable' && <CardDescription className="text-xs text-center">Rarity: {treasure.generationInput.rarityHint}</CardDescription>}
                        </CardHeader>
                        <CardContent className="p-4 text-sm">
                            <ScrollArea className="h-24">
                                <p className="whitespace-pre-wrap text-xs">{treasure.description}</p>
                            </ScrollArea>
                        </CardContent>
                        </Card>
                    ))}
                    </div>
                </ScrollArea>
            </CardContent>
        </Card>
      )}

      {projectClues.length > 0 && (
        <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Network className="h-6 w-6 text-accent" />
                        <CardTitle className="text-2xl">Clues ({projectClues.length})</CardTitle>
                    </div>
                    <Button asChild variant="outline" size="sm">
                        <Link href={`/projects/${projectId}/clue-web`}>Edit Clues</Link>
                    </Button>
                </div>
            </CardHeader>
            <CardContent>
                <ScrollArea className="h-[300px] pr-3">
                    <div className="space-y-3">
                        {projectClues.map(clue => (
                            <Card key={clue.id} className="p-3">
                                <h4 className="font-semibold text-md">{clue.title}</h4>
                                <p className="text-xs text-muted-foreground whitespace-pre-wrap mb-1">{clue.description.substring(0,150)}{clue.description.length > 150 ? '...' : ''}</p>
                                {clue.conclusion && <p className="text-xs"><span className="font-medium">Leads to:</span> {clue.conclusion}</p>}
                                {clue.linkedClues && clue.linkedClues.length > 0 && (
                                    <div className="mt-1">
                                        <span className="text-xs font-medium">Linked to: </span>
                                        {clue.linkedClues.map(linkId => {
                                            const linked = projectClues.find(c => c.id === linkId);
                                            return linked ? <Badge key={linkId} variant="outline" className="mr-1 text-xs">{linked.title}</Badge> : null;
                                        })}
                                    </div>
                                )}
                            </Card>
                        ))}
                    </div>
                </ScrollArea>
            </CardContent>
        </Card>
      )}

    </div>
  );
}
