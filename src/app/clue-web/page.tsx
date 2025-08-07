'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { PlusCircle, Trash2, ShieldQuestion, Lightbulb, Link2 } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import type { Metadata } from 'next';

// Metadata can't be used in client components directly.
// export const metadata: Metadata = {
//   title: 'Clue Web Builder',
// };

const clueSchema = z.object({
  id: z.string(),
  title: z.string().min(1, "Title is required."),
  description: z.string().min(1, "Description is required."),
  linkedClues: z.array(z.string()).optional(), // Array of IDs of linked clues
  conclusion: z.string().optional(), // What this clue might lead to
});

type Clue = z.infer<typeof clueSchema>;

const formSchema = clueSchema.omit({ id: true });
type ClueFormValues = z.infer<typeof formSchema>;

export default function ClueWebPage() {
  const [clues, setClues] = useState<Clue[]>([]);
  const [isClient, setIsClient] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    setIsClient(true);
    // Load clues from local storage if available
    const storedClues = localStorage.getItem('questforge-clues');
    if (storedClues) {
      setClues(JSON.parse(storedClues));
    }
  }, []);

  useEffect(() => {
    if (isClient) {
      localStorage.setItem('questforge-clues', JSON.stringify(clues));
    }
  }, [clues, isClient]);

  const form = useForm<ClueFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      description: '',
      linkedClues: [],
      conclusion: '',
    },
  });

  function onSubmit(data: ClueFormValues) {
    const newClue: Clue = {
      id: Date.now().toString(), // Simple unique ID
      ...data,
    };
    setClues(prevClues => [...prevClues, newClue]);
    toast({
      title: "Clue Added!",
      description: `"${data.title}" has been added to your clue web.`,
    });
    form.reset();
  }

  const deleteClue = (idToDelete: string) => {
    setClues(prevClues => prevClues.filter(clue => clue.id !== idToDelete));
    toast({
      title: "Clue Deleted",
      description: "The clue has been removed from your web.",
      variant: "destructive"
    });
  };

  if (!isClient) {
    return (
      <div className="flex justify-center items-center h-full">
        <ShieldQuestion className="h-16 w-16 animate-pulse text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8">
      <Card className="mb-8 shadow-xl">
        <CardHeader>
          <div className="flex items-center gap-3">
            <ShieldQuestion className="h-8 w-8 text-primary" />
            <CardTitle className="text-3xl">Lore & Clue Web Builder</CardTitle>
          </div>
          <CardDescription>
            Visually organize your investigation using the Three Clue Rule. Add clues, link them, and build your mystery.
            (Full drag-and-drop functionality is planned for a future update.)
          </CardDescription>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <Card className="md:col-span-1">
          <CardHeader>
            <CardTitle className="text-2xl">Add New Clue</CardTitle>
            <CardDescription>Fill in the details for your new clue.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Clue Title</FormLabel>
                      <FormControl><Input placeholder="e.g., Bloodstained Dagger" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Details about the clue, where it's found, what it implies..."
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
                  name="conclusion"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Leads To / Conclusion</FormLabel>
                      <FormControl><Input placeholder="e.g., The old mill, Suspects the Butler" {...field} /></FormControl>
                      <FormDescription>What major conclusion or next step this clue points towards.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="linkedClues"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Linked Clues (Optional)</FormLabel>
                      <Select
                        onValueChange={(value) => {
                          const currentLinks = field.value || [];
                          if (!currentLinks.includes(value)) {
                            field.onChange([...currentLinks, value]);
                          }
                        }}
                      >
                        <FormControl>
                          <SelectTrigger><SelectValue placeholder="Link to another clue..." /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {clues.filter(c => !(field.value || []).includes(c.id)).map(clue => (
                            <SelectItem key={clue.id} value={clue.id}>{clue.title}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {field.value && field.value.length > 0 && (
                        <div className="mt-2 space-x-1">
                          {field.value.map(linkId => {
                            const linkedClue = clues.find(c => c.id === linkId);
                            return linkedClue ? <Badge key={linkId} variant="secondary">{linkedClue.title}</Badge> : null;
                          })}
                        </div>
                      )}
                       <FormDescription>Select clues this one connects to.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full">
                  <PlusCircle className="mr-2 h-4 w-4" /> Add Clue
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="text-2xl">Clue Web</CardTitle>
            <CardDescription>Your collection of clues. Click to expand.</CardDescription>
          </CardHeader>
          <CardContent>
            {clues.length === 0 ? (
              <div className="text-center py-10 text-muted-foreground">
                <Lightbulb className="h-12 w-12 mx-auto mb-4" />
                <p>Your clue web is empty. Add some clues to start building your mystery!</p>
              </div>
            ) : (
              <ScrollArea className="h-[600px] pr-4">
                <div className="space-y-4">
                  {clues.map((clue) => (
                    <Card key={clue.id} className="overflow-hidden">
                      <CardHeader className="flex flex-row items-start justify-between bg-muted/30 p-4">
                        <div>
                          <CardTitle className="text-lg">{clue.title}</CardTitle>
                          {clue.conclusion && <CardDescription className="text-xs">Leads to: {clue.conclusion}</CardDescription>}
                        </div>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This action cannot be undone. This will permanently delete the clue titled "{clue.title}".
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => deleteClue(clue.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </CardHeader>
                      <CardContent className="p-4 text-sm">
                        <p className="whitespace-pre-wrap">{clue.description}</p>
                        {clue.linkedClues && clue.linkedClues.length > 0 && (
                          <>
                            <Separator className="my-3" />
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <Link2 className="h-3 w-3" />
                              <span>Linked to:</span>
                            </div>
                            <div className="mt-1 space-x-1">
                              {clue.linkedClues.map(linkId => {
                                const linkedClue = clues.find(c => c.id === linkId);
                                return linkedClue ? <Badge key={linkId} variant="outline">{linkedClue.title}</Badge> : null;
                              })}
                            </div>
                          </>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </ScrollArea>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
