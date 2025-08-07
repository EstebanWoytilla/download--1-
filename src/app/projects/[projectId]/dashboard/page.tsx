
'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from '@/components/ui/input';
import { ArrowRight, ScrollText, Users, Zap, ShieldQuestion, LayoutDashboard, Lightbulb, ClipboardList, Gift, FolderPlus, Layers, Edit3, Trash2, Sparkles, ArrowUp, ArrowDown, Skull, Swords, BotMessageSquare } from "lucide-react"; 
import type { Project } from '@/app/projects/page';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Form as RHForm, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from "@/components/ui/dialog";
import { generateTitles, type GenerateTitleInput } from '@/ai/flows/generate-title-flow';
import type { GenerateQuestOutput } from '@/ai/flows/generate-quest';
import type { ChatMessage } from '@/ai/schemas/chat-types';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';

interface FeatureCardProps {
  title: string;
  description: string;
  href: string;
  icon: React.ElementType;
  projectId: string;
}

const actFormSchema = z.object({
  actTitle: z.string().min(1, "Act title cannot be empty."),
});
type ActFormValues = z.infer<typeof actFormSchema>;

const editTitleFormSchema = z.object({
  newTitle: z.string().min(1, "Title cannot be empty."),
});
type EditTitleFormValues = z.infer<typeof editTitleFormSchema>;


function FeatureCard({ title, description, href, icon: Icon, projectId }: FeatureCardProps) {
  return (
    <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300 flex flex-col">
      <CardHeader>
        <div className="flex items-center gap-4 mb-2">
          <Icon className="w-8 h-8 text-accent" />
          <CardTitle className="text-2xl">{title}</CardTitle>
        </div>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow">
        {/* Additional content specific to the card can go here if needed */}
      </CardContent>
      <CardFooter>
        <Link href={`/projects/${projectId}${href}`} passHref legacyBehavior>
          <Button variant="outline" className="w-full group">
            Go to {title}
            <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
}

export default function ProjectDashboardPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.projectId as string;
  const [currentProject, setCurrentProject] = useState<Project | null>(null);
  const [allProjects, setAllProjects] = useState<Project[]>([]);
  const [acts, setActs] = useState<Project[]>([]);
  const [isClient, setIsClient] = useState(false);
  const { toast } = useToast();

  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [isGeneratingTitles, setIsGeneratingTitles] = useState(false);
  const [suggestedTitles, setSuggestedTitles] = useState<string[]>([]);

  const actForm = useForm<ActFormValues>({
    resolver: zodResolver(actFormSchema),
    defaultValues: { actTitle: '' },
  });

  const editTitleForm = useForm<EditTitleFormValues>({
    resolver: zodResolver(editTitleFormSchema),
    defaultValues: { newTitle: '' },
  });

  useEffect(() => {
    setIsClient(true);
    if (projectId) {
      const storedProjects = localStorage.getItem('questforge-projects');
      if (storedProjects) {
        const projectsList: Project[] = JSON.parse(storedProjects);
        setAllProjects(projectsList);
        const projectDetails = projectsList.find(p => p.id === projectId);
        if (projectDetails) {
          setCurrentProject(projectDetails);
          editTitleForm.setValue('newTitle', projectDetails.actTitle || projectDetails.name);
          document.title = `${projectDetails.actTitle || projectDetails.name} Dashboard | QuestForge AI`;
          if (projectDetails.projectType === 'Campaign Arc') {
            setActs(projectsList.filter(p => p.parentCampaignId === projectId).sort((a,b) => (a.actOrder || 0) - (b.actOrder || 0) ));
          }
        } else {
          document.title = `Project Not Found | QuestForge AI`;
          router.push('/projects'); 
        }
      } else {
        router.push('/projects');
      }
    }
  }, [projectId, editTitleForm, router]);


  const handleCreateAct = (data: ActFormValues) => {
    if (!currentProject || currentProject.projectType !== 'Campaign Arc') return;

    const newActOrder = acts.length + 1;
    const descriptiveTitle = data.actTitle.trim();
    const newAct: Project = {
      id: Date.now().toString(),
      name: `${currentProject.name} - Act ${newActOrder}: ${descriptiveTitle}`,
      projectType: 'Main Quest', 
      createdAt: new Date().toISOString(),
      parentCampaignId: currentProject.id,
      actTitle: descriptiveTitle,
      actOrder: newActOrder,
      campaignName: currentProject.name,
    };

    const updatedAllProjects = [...allProjects, newAct];
    localStorage.setItem('questforge-projects', JSON.stringify(updatedAllProjects));
    setAllProjects(updatedAllProjects);
    setActs(prevActs => [...prevActs, newAct].sort((a,b) => (a.actOrder || 0) - (b.actOrder || 0)));
    actForm.reset();
    toast({
      title: 'Act Created!',
      description: `Act "${newAct.actTitle}" has been added to the campaign.`,
    });
  };

  const handleDeleteAct = (actIdToDelete: string) => {
    const actToDelete = allProjects.find(p => p.id === actIdToDelete);
    if (!actToDelete) return;

    localStorage.removeItem(`questforge-clues-${actIdToDelete}`);
    localStorage.removeItem(`questforge-npcs-${actIdToDelete}`);
    localStorage.removeItem(`questforge-quest-${actIdToDelete}`);
    localStorage.removeItem(`questforge-encounter-beats-${actIdToDelete}`); // For S.I.R.R. Implementor
    localStorage.removeItem(`questforge-story-encounters-${actIdToDelete}`); // For Story Encounter Builder
    localStorage.removeItem(`questforge-brainstorm-${actIdToDelete}-idea`);
    localStorage.removeItem(`questforge-brainstorm-${actIdToDelete}-conversation`);
    localStorage.removeItem(`questforge-full-adventure-${actIdToDelete}`);
    localStorage.removeItem(`questforge-treasures-${actIdToDelete}`);
    localStorage.removeItem(`questforge-monsters-${actIdToDelete}`);


    let updatedAllProjects = allProjects.filter(p => p.id !== actIdToDelete);
    
    const remainingActsForThisCampaign = updatedAllProjects
      .filter(p => p.parentCampaignId === currentProject?.id)
      .sort((a, b) => (a.actOrder || 0) - (b.actOrder || 0));

    updatedAllProjects = updatedAllProjects.map(proj => {
      const actIndex = remainingActsForThisCampaign.findIndex(act => act.id === proj.id);
      if (proj.parentCampaignId === currentProject?.id && actIndex !== -1) {
        const newOrder = actIndex + 1;
        return {
          ...proj,
          actOrder: newOrder,
          name: `${proj.campaignName} - Act ${newOrder}: ${proj.actTitle}`
        };
      }
      return proj;
    });
    
    localStorage.setItem('questforge-projects', JSON.stringify(updatedAllProjects));
    setAllProjects(updatedAllProjects);
    setActs(remainingActsForThisCampaign.map((act, index) => ({
        ...act, 
        actOrder: index + 1,
        name: `${act.campaignName} - Act ${index + 1}: ${act.actTitle}`
    })));
    
    toast({
      title: 'Act Deleted',
      description: `Act "${actToDelete.actTitle || actToDelete.name}" and its data have been removed. Remaining acts re-numbered.`,
      variant: 'destructive',
    });
  };

  const handleMoveAct = (actId: string, direction: 'up' | 'down') => {
    if (!currentProject || currentProject.projectType !== 'Campaign Arc') return;

    const currentActs = allProjects
      .filter(p => p.parentCampaignId === currentProject.id)
      .sort((a, b) => (a.actOrder || 0) - (b.actOrder || 0));

    const actIndex = currentActs.findIndex(a => a.id === actId);
    if (actIndex === -1) return;

    let newOrderedActs = [...currentActs];

    if (direction === 'up' && actIndex > 0) {
      [newOrderedActs[actIndex - 1], newOrderedActs[actIndex]] = [newOrderedActs[actIndex], newOrderedActs[actIndex - 1]];
    } else if (direction === 'down' && actIndex < newOrderedActs.length - 1) {
      [newOrderedActs[actIndex + 1], newOrderedActs[actIndex]] = [newOrderedActs[actIndex], newOrderedActs[actIndex + 1]];
    } else {
      return; 
    }

    const updatedAllProjects = allProjects.map(p => {
      const foundActInNewOrder = newOrderedActs.find(na => na.id === p.id);
      if (foundActInNewOrder) {
        const newOrder = newOrderedActs.indexOf(foundActInNewOrder) + 1;
        return {
          ...p,
          actOrder: newOrder,
          name: `${currentProject.name} - Act ${newOrder}: ${p.actTitle}`,
        };
      }
      return p;
    });

    localStorage.setItem('questforge-projects', JSON.stringify(updatedAllProjects));
    setAllProjects(updatedAllProjects);
    setActs(updatedAllProjects.filter(p => p.parentCampaignId === currentProject.id).sort((a, b) => (a.actOrder || 0) - (b.actOrder || 0)));
    toast({ title: 'Acts Reordered', description: 'The chronological order of acts has been updated.' });
  };


  const handleOpenEditTitleDialog = () => {
    if (!currentProject) return;
    editTitleForm.setValue('newTitle', currentProject.actTitle || currentProject.name);
    setSuggestedTitles([]);
    setIsEditingTitle(true);
  };
  
  const handleGenerateTitles = async () => {
    if (!currentProject) return;
    setIsGeneratingTitles(true);
    setSuggestedTitles([]);

    const questKey = `questforge-quest-${currentProject.id}`;
    const storedQuest = localStorage.getItem(questKey);
    const questData: GenerateQuestOutput | null = storedQuest ? JSON.parse(storedQuest) : null;

    const ideaKey = `questforge-brainstorm-${currentProject.id}-idea`;
    const storedIdea = localStorage.getItem(ideaKey);
    const initialIdea: string | null = storedIdea ? JSON.parse(storedIdea) : null;

    const conversationKey = `questforge-brainstorm-${currentProject.id}-conversation`;
    const storedConversation = localStorage.getItem(conversationKey);
    const conversationHistory: ChatMessage[] | null = storedConversation ? JSON.parse(storedConversation) : null;
    
    let parentCampaignData: GenerateQuestOutput | null = null;
    if (currentProject.parentCampaignId) {
        const parentQuestKey = `questforge-quest-${currentProject.parentCampaignId}`;
        const storedParentQuest = localStorage.getItem(parentQuestKey);
        parentCampaignData = storedParentQuest ? JSON.parse(storedParentQuest) : null;
    }

    const input: GenerateTitleInput = {
        projectType: currentProject.parentCampaignId ? 'Act' : currentProject.projectType,
        currentTitle: currentProject.actTitle || currentProject.name,
        currentSummary: questData?.summary,
        brainstormInitialIdea: initialIdea || undefined,
        brainstormConversationHistory: conversationHistory || undefined,
        hooks: questData?.adventureHooks,
        possibleComplications: questData?.possibleComplications,
        conclusion: questData?.conclusion,
        clues: questData?.clues,
        parentCampaignSummary: parentCampaignData?.summary,
        actOrder: currentProject.actOrder,
        count: 3,
    };

    try {
        const result = await generateTitles(input);
        setSuggestedTitles(result.suggestedTitles);
    } catch (error) {
        console.error("Error generating titles:", error);
        toast({ title: "AI Error", description: "Could not generate title suggestions.", variant: "destructive" });
    }
    setIsGeneratingTitles(false);
  };

  const handleSaveTitle = (data: EditTitleFormValues) => {
    if (!currentProject) return;
    const newDescriptiveTitle = data.newTitle.trim();
    let updatedProjectName = currentProject.name;
    let updatedActTitle = currentProject.actTitle;

    if (currentProject.parentCampaignId && currentProject.campaignName) { 
        updatedActTitle = newDescriptiveTitle;
        updatedProjectName = `${currentProject.campaignName} - Act ${currentProject.actOrder}: ${newDescriptiveTitle}`;
    } else { 
        updatedProjectName = newDescriptiveTitle;
    }

    const updatedProjects = allProjects.map(p => 
      p.id === currentProject.id 
        ? { ...p, name: updatedProjectName, actTitle: updatedActTitle } 
        : p
    );
    localStorage.setItem('questforge-projects', JSON.stringify(updatedProjects));
    setAllProjects(updatedProjects);
    setCurrentProject(prev => prev ? { ...prev, name: updatedProjectName, actTitle: updatedActTitle } : null);

    const questKey = `questforge-quest-${currentProject.id}`;
    const storedQuest = localStorage.getItem(questKey);
    if (storedQuest) {
        const questData: GenerateQuestOutput = JSON.parse(storedQuest);
        questData.title = updatedActTitle || updatedProjectName; 
        localStorage.setItem(questKey, JSON.stringify(questData));
    }
    
    setIsEditingTitle(false);
    toast({ title: "Title Updated!", description: `Project title changed to "${newDescriptiveTitle}".` });
  };


  if (!isClient || !currentProject) {
    return (
      <div className="flex justify-center items-center h-full">
        <LayoutDashboard className="h-16 w-16 animate-pulse text-primary" />
        <p className="ml-4 text-xl">{isClient && !currentProject && projectId ? "Project not found..." : "Loading project dashboard..."}</p>
      </div>
    );
  }

  const standardFeatures = [
    { title: 'Quest Design Studio', description: 'Brainstorm, outline, and generate full adventures.', href: '/quest-generator', icon: Lightbulb },
    { title: 'NPC Generator', description: 'Design unique NPCs for this project.', href: '/npc-generator', icon: Users },
    { title: 'Monster Generator', description: 'Craft unique monster concepts.', href: '/monster-generator', icon: Skull },
    { title: 'Story Encounter Builder', description: 'Manually define encounters with existing monsters.', href: '/encounter-builder', icon: Swords },
    { title: 'S.I.R.R. Implementor', description: 'Build dynamic encounter beats using S.I.R.R.', href: '/sirr-implementor', icon: Zap },
    { title: 'Clue Web Builder', description: 'Organize mysteries and clues for this project.', href: '/clue-web', icon: ShieldQuestion },
    { title: 'Treasure Generator', description: 'Create unique treasures for your adventure.', href: '/treasure-generator', icon: Gift },
    { title: 'Project Summary', description: 'View all generated content in one place.', href: '/summary', icon: ClipboardList },
  ];
  
  const projectDisplayName = currentProject.actTitle && currentProject.projectType !== 'Campaign Arc' && typeof currentProject.actOrder === 'number'
    ? `Act ${currentProject.actOrder}: ${currentProject.actTitle}`
    : currentProject.name;

  return (
    <div className="container mx-auto py-8 space-y-8">
       <Dialog open={isEditingTitle} onOpenChange={setIsEditingTitle}>
        <DialogContent className="sm:max-w-[525px]">
          <DialogHeader>
            <DialogTitle>Edit Title</DialogTitle>
            <DialogDescription>
              Update the title for "{currentProject.actTitle || currentProject.name}". You can also ask AI for suggestions.
            </DialogDescription>
          </DialogHeader>
          <RHForm {...editTitleForm}>
            <form onSubmit={editTitleForm.handleSubmit(handleSaveTitle)} className="space-y-4">
              <FormField
                control={editTitleForm.control}
                name="newTitle"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{currentProject.parentCampaignId ? "New Act Descriptive Title" : "New Project Name"}</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="button" variant="outline" onClick={handleGenerateTitles} disabled={isGeneratingTitles} className="w-full">
                {isGeneratingTitles ? <LoadingSpinner /> : <Sparkles className="mr-2 h-4 w-4" />}
                AI Suggest Titles
              </Button>
              {suggestedTitles.length > 0 && (
                <div className="space-y-2 mt-2 p-2 border rounded-md max-h-40 overflow-y-auto">
                  <p className="text-sm font-medium text-muted-foreground">Suggestions:</p>
                  {suggestedTitles.map((title, index) => (
                    <Button
                      key={index}
                      variant="ghost"
                      size="sm"
                      className="w-full justify-start text-left"
                      onClick={() => editTitleForm.setValue('newTitle', title)}
                    >
                      {title}
                    </Button>
                  ))}
                </div>
              )}
              <DialogFooter>
                <DialogClose asChild>
                    <Button type="button" variant="outline">Cancel</Button>
                </DialogClose>
                <Button type="submit">Save New Title</Button>
              </DialogFooter>
            </form>
          </RHForm>
        </DialogContent>
      </Dialog>


      {currentProject.projectType === 'Campaign Arc' ? (
      <div className="space-y-8">
        <Card className="shadow-xl">
          <CardHeader>
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3"> 
                    <Layers className="h-10 w-10 text-primary" />
                    <div>
                        <CardTitle className="text-4xl">{currentProject.name}</CardTitle>
                        <CardDescription className="text-lg">Manage the Acts and overarching story of your campaign.</CardDescription>
                    </div>
                </div>
                <Button variant="ghost" size="icon" onClick={handleOpenEditTitleDialog} title="Edit Campaign Title">
                    <Edit3 className="h-5 w-5" />
                </Button>
            </div>
          </CardHeader>
          <CardContent>
             <p className="text-muted-foreground mb-4">
              Define the overall themes, main villain, and overarching plot for your entire campaign in its own Quest Design Studio. Then, create and manage individual Acts below.
            </p>
            <Link href={`/projects/${currentProject.id}/quest-generator`} passHref legacyBehavior>
              <Button variant="outline" className="mb-6 group">
                <ScrollText className="mr-2 h-5 w-5" /> Edit Campaign Arc Outline <ArrowRight className="ml-auto h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Manage Campaign Acts</CardTitle>
          </CardHeader>
          <CardContent>
            <RHForm {...actForm}>
              <form onSubmit={actForm.handleSubmit(handleCreateAct)} className="flex items-end gap-4 mb-6 p-4 border rounded-md bg-card">
                <FormField
                  control={actForm.control}
                  name="actTitle"
                  render={({ field }) => (
                    <FormItem className="flex-grow">
                      <FormLabel>New Act Descriptive Title (e.g., The Gathering Storm)</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter descriptive title for the new Act" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" size="lg">
                  <FolderPlus className="mr-2 h-5 w-5" /> Create Act
                </Button>
              </form>
            </RHForm>
            
            {acts.length === 0 ? (
              <p className="text-muted-foreground text-center py-4">No Acts created yet for this campaign. Use the form above to add your first Act.</p>
            ) : (
              <div className="space-y-4">
                {acts.map((act, index) => (
                  <Card key={act.id} className="hover:shadow-md transition-shadow">
                    <CardHeader className="flex flex-row items-center justify-between p-4">
                      <div className="flex items-center gap-3">
                        <div className="flex flex-col items-center">
                            <Button 
                                variant="ghost" 
                                size="icon" 
                                onClick={() => handleMoveAct(act.id, 'up')}
                                disabled={index === 0}
                                className="h-6 w-6"
                            >
                                <ArrowUp className="h-4 w-4" />
                            </Button>
                            <span className="text-xs text-muted-foreground">Act {act.actOrder}</span>
                            <Button 
                                variant="ghost" 
                                size="icon" 
                                onClick={() => handleMoveAct(act.id, 'down')}
                                disabled={index === acts.length - 1}
                                className="h-6 w-6"
                            >
                                <ArrowDown className="h-4 w-4" />
                            </Button>
                        </div>
                        <div>
                            <CardTitle className="text-xl">{act.actTitle}</CardTitle>
                            <CardDescription>Type: {act.projectType}</CardDescription>
                        </div>
                      </div>
                       <div className="flex items-center gap-2">
                        <Link href={`/projects/${act.id}/dashboard`} passHref legacyBehavior>
                          <Button variant="outline" size="sm" className="group">
                            Open Act <ArrowRight className="ml-1 h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
                          </Button>
                        </Link>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete Act "{act.actTitle || act.name}"?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This will permanently delete this Act and all its associated data. This action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDeleteAct(act.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                                Delete Act
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </CardHeader>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
         <CardFooter className="justify-center mt-8">
            <Link href={`/projects`} passHref legacyBehavior>
                <Button variant="default" className="group">
                    <LayoutDashboard className="mr-2 h-4 w-4"/> Back to All QuestForges
                </Button>
            </Link>
        </CardFooter>
      </div>
      ) : (
      <div className="container mx-auto py-8">
        <header className="mb-12">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 mb-2">
                    <LayoutDashboard className="h-10 w-10 text-primary" />
                    <h1 className="text-4xl font-bold text-primary">{projectDisplayName}</h1>
                </div>
                 <Button variant="ghost" size="icon" onClick={handleOpenEditTitleDialog} title="Edit Project Title">
                    <Edit3 className="h-6 w-6" />
                </Button>
            </div>

            {currentProject.parentCampaignId && currentProject.campaignName && (
                <div className="mb-4 p-3 bg-accent/10 border border-accent/30 rounded-md text-sm text-accent-foreground">
                    This is <span className="font-semibold">Act {currentProject.actOrder}: "{currentProject.actTitle || currentProject.name}"</span>, part of the campaign <span className="font-semibold">"{currentProject.campaignName}"</span>.
                    <Link href={`/projects/${currentProject.parentCampaignId}/dashboard`} className="ml-2 text-primary hover:underline font-medium">
                        (Return to Campaign Hub)
                    </Link>
                </div>
            )}
            <p className="text-xl text-muted-foreground">
            Welcome to your QuestForge for "{currentProject.name}". Use the tools below to build out your adventure.
            </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {standardFeatures.map(feature => (
            <FeatureCard
                key={feature.href}
                {...feature}
                projectId={projectId}
            />
            ))}
        </div>

        <section className="mt-16 py-12 bg-card rounded-lg shadow-md">
            <div className="container mx-auto text-center">
            <h2 className="text-3xl font-semibold mb-6 text-primary">Continue Building "{currentProject.name}"</h2>
            <p className="text-lg text-muted-foreground mb-8 max-w-xl mx-auto">
                Dive back into your creative process. All your work here is saved within this QuestForge.
            </p>
            <Link href={`/projects/${projectId}/quest-generator`} passHref legacyBehavior>
                <Button size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90">
                Open Quest Design Studio <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
            </Link>
            </div>
        </section>
        <CardFooter className="justify-center mt-8">
                <Link href={`/projects`} passHref legacyBehavior>
                    <Button variant="outline" className="group">
                        <LayoutDashboard className="mr-2 h-4 w-4"/> Back to All QuestForges
                    </Button>
                </Link>
            </CardFooter>
        </div>
        )}
    </div>
  );
}

    