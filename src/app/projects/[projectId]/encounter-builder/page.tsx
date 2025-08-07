
'use client';

import { useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { useParams } from 'next/navigation';
import { ScrollArea } from '@/components/ui/scroll-area';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Swords, LayoutDashboard, ScrollText, Users, Zap, Network, ClipboardList, Gift, Skull, ArrowRight, PlusCircle, Trash2, Sparkles, Lightbulb } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import type { DisplayMonsterConceptOutput as MonsterData } from '../monster-generator/page'; // Assuming this path
import type { GenerateQuestOutput } from '@/ai/flows/generate-quest';
import { suggestMonstersForEncounter, type EncounterMonsterSuggestionInput, type EncounterMonsterSuggestionOutput } from '@/ai/flows/suggest-encounter-monsters';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';

interface Project {
  id: string;
  name: string;
  createdAt: string;
}

const encounterFormSchema = z.object({
  name: z.string().min(1, "Encounter name is required."),
  difficulty: z.enum(['Trivial', 'Easy', 'Medium', 'Hard', 'Deadly']),
  environment: z.string().min(1, "Environment description is required."),
  description: z.string().optional(),
  selectedMonsterIds: z.array(z.string()).optional(),
});

type EncounterFormValues = z.infer<typeof encounterFormSchema>;

export interface StoryEncounter {
  id: string;
  name: string;
  difficulty: EncounterFormValues['difficulty'];
  environment: string;
  description?: string;
  monsterIds: string[];
}

const difficultyLevels: EncounterFormValues['difficulty'][] = ['Trivial', 'Easy', 'Medium', 'Hard', 'Deadly'];

export default function StoryEncounterBuilderPage() {
  const [isClient, setIsClient] = useState(false);
  const params = useParams();
  const projectId = params.projectId as string;
  const [projectName, setProjectName] = useState<string>('');
  const { toast } = useToast();

  const [encounters, setEncounters] = useState<StoryEncounter[]>([]);
  const [projectMonsters, setProjectMonsters] = useState<MonsterData[]>([]);
  const [questSummary, setQuestSummary] = useState<string | undefined>(undefined);
  
  const [isLoadingAISuggestions, setIsLoadingAISuggestions] = useState(false);
  const [aiMonsterSuggestions, setAIMonsterSuggestions] = useState<EncounterMonsterSuggestionOutput | null>(null);


  const getEncountersKey = (id: string) => `questforge-story-encounters-${id}`;
  const getMonstersKey = (id: string) => `questforge-monsters-${id}`;
  const getQuestKey = (id: string) => `questforge-quest-${id}`;


  const form = useForm<EncounterFormValues>({
    resolver: zodResolver(encounterFormSchema),
    defaultValues: {
      name: '',
      difficulty: 'Medium',
      environment: '',
      description: '',
      selectedMonsterIds: [],
    },
  });

  useEffect(() => {
    setIsClient(true);
    if (projectId) {
      const storedProjects = localStorage.getItem('questforge-projects');
      if (storedProjects) {
        const projectsList: Project[] = JSON.parse(storedProjects);
        const currentProject = projectsList.find(p => p.id === projectId);
        if (currentProject) {
          setProjectName(currentProject.name);
          document.title = `Story Encounter Builder - ${currentProject.name} | QuestForge AI`;
        } else {
          document.title = `Story Encounter Builder | QuestForge AI`;
        }
      }
      const storedEncounters = localStorage.getItem(getEncountersKey(projectId));
      if (storedEncounters) setEncounters(JSON.parse(storedEncounters));

      const storedMonsters = localStorage.getItem(getMonstersKey(projectId));
      if (storedMonsters) setProjectMonsters(JSON.parse(storedMonsters));
      
      const storedQuest = localStorage.getItem(getQuestKey(projectId));
      if (storedQuest) {
        const parsedQuest: GenerateQuestOutput = JSON.parse(storedQuest);
        setQuestSummary(parsedQuest.summary);
      }
    } else {
      document.title = `Story Encounter Builder | QuestForge AI`;
    }
  }, [projectId]);

  useEffect(() => {
    if (isClient && projectId) {
      localStorage.setItem(getEncountersKey(projectId), JSON.stringify(encounters));
    }
  }, [encounters, isClient, projectId]);

  const handleAISuggestMonsters = async () => {
    setIsLoadingAISuggestions(true);
    setAIMonsterSuggestions(null);
    const formData = form.getValues();

    try {
      const input: EncounterMonsterSuggestionInput = {
        encounterDifficulty: formData.difficulty,
        encounterEnvironment: formData.environment,
        encounterDescription: formData.description,
        questSummary: questSummary,
        existingProjectMonsterNames: projectMonsters.map(m => m.name),
        // For now, using defaults for party level/size. These could be project settings later.
        averagePartyLevel: 5, 
        partySize: 4,
        targetMonsterCount: 3, // Suggest 3 types by default
      };
      const result = await suggestMonstersForEncounter(input);
      setAIMonsterSuggestions(result);
      toast({ title: "AI Monster Suggestions Ready", description: "Review the suggestions below." });
    } catch (error) {
      console.error("Error getting AI monster suggestions:", error);
      toast({ title: "AI Suggestion Error", description: "Could not get monster suggestions from AI.", variant: "destructive" });
    }
    setIsLoadingAISuggestions(false);
  };

  function onSubmit(data: EncounterFormValues) {
    const newEncounter: StoryEncounter = {
      id: Date.now().toString(),
      name: data.name,
      difficulty: data.difficulty,
      environment: data.environment,
      description: data.description,
      monsterIds: data.selectedMonsterIds || [],
    };
    setEncounters(prev => [newEncounter, ...prev]);
    form.reset();
    setAIMonsterSuggestions(null); // Clear suggestions after saving
    toast({
      title: "Encounter Created!",
      description: `"${newEncounter.name}" has been added to your story.`,
    });
  }

  const deleteEncounter = (idToDelete: string) => {
    setEncounters(prev => prev.filter(enc => enc.id !== idToDelete));
    toast({
      title: "Encounter Deleted",
      description: "The encounter has been removed.",
      variant: "destructive"
    });
  };

  if (!isClient) {
    return (
      <div className="flex justify-center items-center h-full">
        <Swords className="h-16 w-16 animate-pulse text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 space-y-8">
      <Card className="shadow-xl">
        <CardHeader>
          <div className="flex items-center gap-3">
            <Swords className="h-8 w-8 text-primary" />
            <div>
              <CardTitle className="text-3xl">Story Encounter Builder</CardTitle>
              {projectName && <CardDescription className="text-lg">For Project: {projectName}</CardDescription>}
            </div>
          </div>
          <CardDescription>
            Manually define encounters for your story. Add existing monsters from your project or get AI suggestions.
          </CardDescription>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <Card className="md:col-span-1">
          <CardHeader>
            <CardTitle className="text-2xl">Create New Encounter</CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Encounter Name</FormLabel>
                      <FormControl><Input placeholder="e.g., Goblin Ambush in the Woods" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="difficulty"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Difficulty Level</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl><SelectTrigger><SelectValue placeholder="Select difficulty" /></SelectTrigger></FormControl>
                        <SelectContent>
                          {difficultyLevels.map(level => <SelectItem key={level} value={level}>{level}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="environment"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Environment Description</FormLabel>
                      <FormControl><Input placeholder="e.g., Dark forest clearing, Ruined temple courtyard" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Encounter Overview (Optional)</FormLabel>
                      <FormControl><Textarea placeholder="Briefly describe the encounter's setup or goal." {...field} className="min-h-[80px]" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormItem>
                  <FormLabel>Select Monsters for Encounter</FormLabel>
                  {projectMonsters.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No monsters created for this project yet. 
                      <Link href={`/projects/${projectId}/monster-generator`} className="text-primary hover:underline ml-1">Create some monsters first.</Link>
                    </p>
                  ) : (
                    <ScrollArea className="h-[150px] border rounded-md p-2">
                      {projectMonsters.map(monster => (
                        <FormField
                          key={monster.id}
                          control={form.control}
                          name="selectedMonsterIds"
                          render={({ field }) => {
                            return (
                              <FormItem className="flex flex-row items-start space-x-3 space-y-0 py-1">
                                <FormControl>
                                  <Checkbox
                                    checked={field.value?.includes(monster.id)}
                                    onCheckedChange={(checked) => {
                                      return checked
                                        ? field.onChange([...(field.value || []), monster.id])
                                        : field.onChange(field.value?.filter(id => id !== monster.id));
                                    }}
                                  />
                                </FormControl>
                                <FormLabel className="text-sm font-normal">
                                  {monster.name} (CR {monster.generationInput?.challengeRating || 'N/A'})
                                </FormLabel>
                              </FormItem>
                            );
                          }}
                        />
                      ))}
                    </ScrollArea>
                  )}
                </FormItem>
                
                <Button type="button" variant="outline" onClick={handleAISuggestMonsters} disabled={isLoadingAISuggestions} className="w-full">
                  {isLoadingAISuggestions ? <LoadingSpinner /> : <Sparkles className="mr-2 h-4 w-4" />} AI Suggest Monsters
                </Button>

                {aiMonsterSuggestions && (
                  <Card className="mt-4 p-4 bg-muted/30">
                    <CardTitle className="text-md mb-2 flex items-center gap-2"><Lightbulb className="text-accent h-5 w-5"/>AI Monster Suggestions</CardTitle>
                    <ScrollArea className="h-[200px] space-y-2 pr-2">
                      {aiMonsterSuggestions.suggestedMonsters.map((suggestion, index) => (
                        <div key={index} className="p-2 border rounded-md bg-card text-xs mb-2">
                          <p><strong>Name:</strong> {suggestion.name} (Count: {suggestion.count || 1})</p>
                          {suggestion.crEstimate && <p><strong>Est. CR:</strong> {suggestion.crEstimate}</p>}
                          {suggestion.role && <p><strong>Role:</strong> {suggestion.role}</p>}
                          {suggestion.reasoning && <p><strong>Reasoning:</strong> {suggestion.reasoning}</p>}
                        </div>
                      ))}
                    </ScrollArea>
                    {aiMonsterSuggestions.overallEncounterNotes && (
                      <div className="mt-2 pt-2 border-t">
                        <p className="text-xs font-semibold">Overall Notes:</p>
                        <p className="text-xs whitespace-pre-wrap">{aiMonsterSuggestions.overallEncounterNotes}</p>
                      </div>
                    )}
                     <p className="text-xs text-muted-foreground mt-2">Note: Use these AI suggestions to guide your manual monster selection above or to create new monsters.</p>
                  </Card>
                )}

                <Button type="submit" className="w-full">
                  <PlusCircle className="mr-2 h-4 w-4" /> Create Encounter
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="text-2xl">Story Encounters ({encounters.length})</CardTitle>
            <CardDescription>Encounters defined for "{projectName}".</CardDescription>
          </CardHeader>
          <CardContent>
            {encounters.length === 0 ? (
              <div className="text-center py-10 text-muted-foreground">
                <Swords className="h-12 w-12 mx-auto mb-4" />
                <p>No encounters created yet. Use the form to build your first encounter.</p>
              </div>
            ) : (
              <ScrollArea className="h-[600px] pr-3">
                <div className="space-y-4">
                  {encounters.map(encounter => (
                    <Card key={encounter.id} className="overflow-hidden">
                      <CardHeader className="flex flex-row items-start justify-between bg-muted/30 p-4">
                        <div>
                          <CardTitle className="text-lg">{encounter.name}</CardTitle>
                          <CardDescription className="text-xs">
                            Difficulty: {encounter.difficulty} | Environment: {encounter.environment}
                          </CardDescription>
                        </div>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete Encounter?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This will permanently delete the encounter "{encounter.name}". Are you sure?
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => deleteEncounter(encounter.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </CardHeader>
                      <CardContent className="p-4 text-sm space-y-2">
                        {encounter.description && <p className="whitespace-pre-wrap"><strong>Overview:</strong> {encounter.description}</p>}
                        <div>
                          <strong>Monsters:</strong>
                          {encounter.monsterIds.length > 0 ? (
                            <ul className="list-disc list-inside ml-4 text-xs">
                              {encounter.monsterIds.map(monsterId => {
                                const monster = projectMonsters.find(m => m.id === monsterId);
                                return <li key={monsterId}>{monster ? `${monster.name} (CR ${monster.generationInput?.challengeRating || 'N/A'})` : `Unknown Monster (ID: ${monsterId})`}</li>;
                              })}
                            </ul>
                          ) : (
                            <span className="text-xs text-muted-foreground ml-1">None selected.</span>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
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
            <Link href={`/projects/${projectId}/monster-generator`} passHref legacyBehavior>
                <Button variant="outline" className="w-full group text-sm">
                    <Skull className="mr-2 h-4 w-4"/> Monster Generator <ArrowRight className="ml-auto h-4 w-4 group-hover:translate-x-1 transition-transform" />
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
        <CardFooter>
            <Link href={`/projects/${projectId}/dashboard`} passHref legacyBehavior>
                <Button variant="default" className="w-full sm:w-auto group">
                    <LayoutDashboard className="mr-2 h-4 w-4"/> Back to Project Dashboard
                </Button>
            </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
