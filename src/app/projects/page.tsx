
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { PlusCircle, ArrowRight, FolderOpen, Trash2, Edit3, Briefcase } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

export interface Project {
  id: string;
  name: string;
  projectType: 'Side Quest' | 'Main Quest' | 'Campaign Arc';
  createdAt: string;
  parentCampaignId?: string; // For linking Acts to a Campaign
  actTitle?: string;         // Specific title for an Act
  campaignName?: string;     // Name of the parent campaign, stored for easy display in Act context
}

const projectFormSchema = z.object({
  projectName: z.string().min(1, "Project name cannot be empty."),
  projectType: z.enum(['Side Quest', 'Main Quest', 'Campaign Arc'], {
    required_error: "You must select a project type."
  }),
});

type ProjectFormValues = z.infer<typeof projectFormSchema>;

const LOCAL_STORAGE_KEY = 'questforge-projects';

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [isClient, setIsClient] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const form = useForm<ProjectFormValues>({
    resolver: zodResolver(projectFormSchema),
    defaultValues: {
      projectName: '',
      projectType: 'Side Quest',
    },
  });

  useEffect(() => {
    setIsClient(true);
    document.title = "My QuestForges | QuestForge AI";
    const storedProjects = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (storedProjects) {
      setProjects(JSON.parse(storedProjects));
    }
  }, []);

  useEffect(() => {
    if (isClient) {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(projects));
    }
  }, [projects, isClient]);

  const onSubmit = (data: ProjectFormValues) => {
    if (editingProject) {
      // Handle Save Edit
      setProjects(prev => prev.map(p => p.id === editingProject.id ? {...p, name: data.projectName.trim(), projectType: data.projectType} : p));
      setEditingProject(null);
      form.reset({ projectName: '', projectType: 'Side Quest'});
      toast({ title: "Project Updated", description: `Project "${data.projectName.trim()}" saved.` });
    } else {
      // Handle Create Project
      const newProject: Project = {
        id: Date.now().toString(),
        name: data.projectName.trim(),
        projectType: data.projectType,
        createdAt: new Date().toISOString(),
      };
      setProjects(prev => [newProject, ...prev]);
      form.reset({ projectName: '', projectType: 'Side Quest'});
      toast({
        title: 'Project Created!',
        description: `"${newProject.name}" (${newProject.projectType}) has been successfully created.`,
      });
      router.push(`/projects/${newProject.id}/dashboard`);
    }
  };

  const handleEditProject = (project: Project) => {
    setEditingProject(project);
    form.reset({ projectName: project.name, projectType: project.projectType });
  };
  
  const cancelEdit = () => {
    setEditingProject(null);
    form.reset({ projectName: '', projectType: 'Side Quest'});
  }

  const handleDeleteProject = (projectIdToDelete: string) => {
    const projectToDelete = projects.find(p => p.id === projectIdToDelete);
    if (!projectToDelete) return;

    let projectsToDeleteIds = [projectIdToDelete];

    // If it's a campaign, also mark its acts for deletion conceptually (actual deletion will cascade or be handled by user)
    if (projectToDelete.projectType === 'Campaign Arc') {
      const actsOfCampaign = projects.filter(p => p.parentCampaignId === projectIdToDelete);
      actsOfCampaign.forEach(act => {
        // For now, we just delete the top-level. A more robust system might cascade or warn.
        // This example simplifies to deleting all related for safety in this context.
        projectsToDeleteIds.push(act.id);
      });
    }
    
    projectsToDeleteIds.forEach(id => {
        localStorage.removeItem(`questforge-clues-${id}`);
        localStorage.removeItem(`questforge-npcs-${id}`);
        localStorage.removeItem(`questforge-quest-${id}`);
        localStorage.removeItem(`questforge-encounter-beats-${id}`);
        localStorage.removeItem(`questforge-brainstorm-${id}-idea`);
        localStorage.removeItem(`questforge-brainstorm-${id}-conversation`);
        localStorage.removeItem(`questforge-full-adventure-${id}`);
        localStorage.removeItem(`questforge-treasures-${id}`);
    });


    setProjects(prev => prev.filter(p => !projectsToDeleteIds.includes(p.id)));
    
    toast({
      title: 'Project Deleted',
      description: `Project "${projectToDelete.name}" and its associated data (including Acts if it was a Campaign) have been removed.`,
      variant: 'destructive',
    });
  };

  if (!isClient) {
    return (
      <div className="flex justify-center items-center h-full">
        <FolderOpen className="h-16 w-16 animate-pulse text-primary" />
        <p className="ml-4 text-xl">Loading QuestForges...</p>
      </div>
    );
  }
  
  // Filter out "Act" projects from the main listing, they will be shown under their parent campaign
  const topLevelProjects = projects.filter(p => !p.parentCampaignId);
  const sortedProjects = [...topLevelProjects].sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <div className="container mx-auto py-8">
      <Card className="mb-8 shadow-xl">
        <CardHeader>
          <div className="flex items-center gap-3">
            <FolderOpen className="h-8 w-8 text-primary" />
            <CardTitle className="text-3xl">My QuestForges</CardTitle>
          </div>
          <CardDescription>
            Manage your campaigns and creative projects. Each QuestForge is a separate workspace for your ideas.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-4">
                <FormField
                  control={form.control}
                  name="projectName"
                  render={({ field }) => (
                    <FormItem className="flex-grow">
                      <FormLabel className="sr-only">Project Name</FormLabel>
                      <FormControl>
                        <Input placeholder={editingProject ? "Enter new name..." : "New QuestForge name..."} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="projectType"
                  render={({ field }) => (
                    <FormItem className="sm:min-w-[180px]">
                       <FormLabel className="sr-only">Project Type</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select project type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Side Quest">Side Quest</SelectItem>
                          <SelectItem value="Main Quest">Main Quest</SelectItem>
                          <SelectItem value="Campaign Arc">Campaign Arc</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              {editingProject ? (
                  <div className="flex gap-2">
                      <Button type="submit" className="w-full sm:w-auto bg-green-600 hover:bg-green-700">Save Changes</Button>
                      <Button type="button" onClick={cancelEdit} variant="outline" className="w-full sm:w-auto">Cancel</Button>
                  </div>
              ) : (
                  <Button type="submit" className="w-full sm:w-auto">
                  <PlusCircle className="mr-2 h-4 w-4" /> Create QuestForge
                  </Button>
              )}
            </form>
          </Form>
        </CardContent>
      </Card>

      {sortedProjects.length === 0 && !projects.some(p => p.parentCampaignId) ? ( // Check if there are truly no projects at all
        <Card>
          <CardContent className="py-10 flex flex-col items-center justify-center text-center">
            <FolderOpen className="w-16 h-16 text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold mb-2">No QuestForges Yet</h3>
            <p className="text-muted-foreground">
              Create your first QuestForge to start building your adventures!
            </p>
          </CardContent>
        </Card>
      ) : (
        <ScrollArea className="h-[calc(100vh-22rem)] pr-4"> {/* Adjust height as needed */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sortedProjects.map(project => (
              <Card key={project.id} className="shadow-lg hover:shadow-xl transition-shadow duration-300 flex flex-col">
                <CardHeader>
                  <CardTitle className="text-xl">{project.name}</CardTitle>
                  <CardDescription className="flex items-center gap-1.5 text-xs">
                    <Briefcase className="h-3 w-3" /> {project.projectType}
                  </CardDescription>
                  <CardDescription>
                    Created: {new Date(project.createdAt).toLocaleDateString()}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex-grow">
                  {/* Placeholder for future project details like last modified, item count etc. */}
                </CardContent>
                <CardFooter className="flex flex-col sm:flex-row gap-2 justify-between">
                  <Link href={`/projects/${project.id}/dashboard`} passHref legacyBehavior>
                    <Button variant="outline" className="w-full sm:w-auto group">
                      Open <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </Link>
                  <div className="flex gap-2 w-full sm:w-auto">
                    <Button variant="ghost" size="icon" onClick={() => handleEditProject(project)} className="text-muted-foreground hover:text-primary">
                        <Edit3 className="h-4 w-4" />
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete the QuestForge "{project.name}" ({project.projectType}) and all its associated data (including any Acts if this is a Campaign Arc).
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => handleDeleteProject(project.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                            Delete Project
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </CardFooter>
              </Card>
            ))}
          </div>
        </ScrollArea>
      )}
    </div>
  );
}

    