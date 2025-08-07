'use client';

import { useState } from 'react';
import { useForm, Controller, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { generateQuest, type GenerateQuestInput, type GenerateQuestOutput } from '@/ai/flows/generate-quest';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { PrintButton } from '@/components/shared/PrintButton';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Separator } from '@/components/ui/separator';
import { ScrollText, Sparkles, Zap } from 'lucide-react';
import type { Metadata } from 'next';

// Metadata can't be used in client components directly.
// export const metadata: Metadata = {
//   title: 'Quest Generator',
// };

const formSchema = z.object({
  questType: z.enum(['Side Quest', 'Main Quest', 'Campaign Arc']),
  genre: z.enum(['High Fantasy', 'Horror', 'Mystery', 'Post-Apocalyptic', 'Cyberpunk', 'Modern Magic']),
  settingStyle: z.enum(['Urban', 'Wilderness', 'Dungeon', 'Swamp', 'Arctic', 'Space']),
  playerLevelRange: z.string().min(1, "Player level range is required."),
  encounterFrequency: z.enum(['Combat-heavy', 'RP-heavy', 'Puzzle-heavy', 'Balanced']),
  sirrIntegration: z.array(z.enum(['Shift', 'Impose', 'Raise', 'Resolve'])).optional(),
  includeMystery: z.boolean().default(false),
  // Optional mystery fields, only shown if includeMystery is true
  mysteryToggles: z.object({
    redHerrings: z.boolean().default(false),
    proactiveClues: z.boolean().default(false),
    emotionalStakes: z.boolean().default(false),
  }).optional(),
});

type QuestFormValues = z.infer<typeof formSchema>;

const sirrOptions = [
  { id: 'Shift', label: 'Shift (Environment changes)' },
  { id: 'Impose', label: 'Impose (New threats or obstacles)' },
  { id: 'Raise', label: 'Raise (Stakes are heightened)' },
  { id: 'Resolve', label: 'Resolve (New paths or solutions open)' },
] as const;


export default function QuestGeneratorPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [generatedQuest, setGeneratedQuest] = useState<GenerateQuestOutput | null>(null);
  const { toast } = useToast();

  const form = useForm<QuestFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      questType: 'Side Quest',
      genre: 'High Fantasy',
      settingStyle: 'Wilderness',
      playerLevelRange: '1-5',
      encounterFrequency: 'Balanced',
      sirrIntegration: [],
      includeMystery: false,
      mysteryToggles: {
        redHerrings: false,
        proactiveClues: false,
        emotionalStakes: false,
      }
    },
  });

  const includeMysteryValue = useWatch({
    control: form.control,
    name: 'includeMystery',
  });

  async function onSubmit(data: QuestFormValues) {
    setIsLoading(true);
    setGeneratedQuest(null);
    try {
      const input: GenerateQuestInput = {
        ...data,
        // Ensure sirrIntegration is an array of the correct enum values
        sirrIntegration: data.sirrIntegration as GenerateQuestInput['sirrIntegration']
      };
      const result = await generateQuest(input);
      setGeneratedQuest(result);
      toast({
        title: "Quest Generated!",
        description: "Your new adventure awaits.",
      });
    } catch (error) {
      console.error("Error generating quest:", error);
      toast({
        title: "Error",
        description: "Could not generate quest. Please try again.",
        variant: "destructive",
      });
    }
    setIsLoading(false);
  }

  return (
    <div className="container mx-auto py-8">
      <Card className="mb-8 shadow-xl">
        <CardHeader>
          <div className="flex items-center gap-3">
            <ScrollText className="h-8 w-8 text-primary" />
            <CardTitle className="text-3xl">Guided Quest Generator</CardTitle>
          </div>
          <CardDescription>
            Fill in the details below to generate a unique quest with AI. Each step helps tailor the adventure to your needs.
          </CardDescription>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Quest Parameters</CardTitle>
            <CardDescription>Define the core elements of your quest.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="questType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Quest Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger><SelectValue placeholder="Select quest type" /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {['Side Quest', 'Main Quest', 'Campaign Arc'].map(type => (
                            <SelectItem key={type} value={type}>{type}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="genre"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Genre</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger><SelectValue placeholder="Select genre" /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {['High Fantasy', 'Horror', 'Mystery', 'Post-Apocalyptic', 'Cyberpunk', 'Modern Magic'].map(genre => (
                            <SelectItem key={genre} value={genre}>{genre}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="settingStyle"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Setting Style</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger><SelectValue placeholder="Select setting style" /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {['Urban', 'Wilderness', 'Dungeon', 'Swamp', 'Arctic', 'Space'].map(style => (
                            <SelectItem key={style} value={style}>{style}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="playerLevelRange"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Player Level Range (e.g., 1-5, 5-10)</FormLabel>
                      <FormControl><Input placeholder="e.g., 1-5" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="encounterFrequency"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Encounter Frequency & Style</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger><SelectValue placeholder="Select encounter style" /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {['Combat-heavy', 'RP-heavy', 'Puzzle-heavy', 'Balanced'].map(freq => (
                            <SelectItem key={freq} value={freq}>{freq}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="sirrIntegration"
                  render={() => (
                    <FormItem>
                      <div className="mb-4">
                        <FormLabel className="text-base">S.I.R.R. Method Integration</FormLabel>
                        <FormDescription>
                          Select environmental dynamics to include (Shift, Impose, Raise, Resolve).
                        </FormDescription>
                      </div>
                      {sirrOptions.map((item) => (
                        <FormField
                          key={item.id}
                          control={form.control}
                          name="sirrIntegration"
                          render={({ field }) => {
                            return (
                              <FormItem
                                key={item.id}
                                className="flex flex-row items-start space-x-3 space-y-0"
                              >
                                <FormControl>
                                  <Checkbox
                                    checked={field.value?.includes(item.id)}
                                    onCheckedChange={(checked) => {
                                      return checked
                                        ? field.onChange([...(field.value || []), item.id])
                                        : field.onChange(
                                            field.value?.filter(
                                              (value) => value !== item.id
                                            )
                                          )
                                    }}
                                  />
                                </FormControl>
                                <FormLabel className="font-normal">
                                  {item.label}
                                </FormLabel>
                              </FormItem>
                            )
                          }}
                        />
                      ))}
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="includeMystery"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">Mystery Design Module</FormLabel>
                        <FormDescription>
                          Enable to generate at least 3 clues for every major conclusion.
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                {includeMysteryValue && (
                  <Card className="p-4 bg-secondary/30">
                    <CardHeader className="p-2">
                      <CardTitle className="text-lg">Mystery Options</CardTitle>
                    </CardHeader>
                    <CardContent className="p-2 space-y-4">
                       <FormField
                          control={form.control}
                          name="mysteryToggles.redHerrings"
                          render={({ field }) => (
                            <FormItem className="flex flex-row items-center justify-between">
                              <FormLabel>Include Red Herrings</FormLabel>
                              <FormControl>
                                <Switch checked={field.value} onCheckedChange={field.onChange} />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="mysteryToggles.proactiveClues"
                          render={({ field }) => (
                            <FormItem className="flex flex-row items-center justify-between">
                              <FormLabel>Include Proactive Clues</FormLabel>
                              <FormControl>
                                <Switch checked={field.value} onCheckedChange={field.onChange} />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="mysteryToggles.emotionalStakes"
                          render={({ field }) => (
                            <FormItem className="flex flex-row items-center justify-between">
                              <FormLabel>Add Emotional Stakes</FormLabel>
                              <FormControl>
                                <Switch checked={field.value} onCheckedChange={field.onChange} />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                    </CardContent>
                  </Card>
                )}

                <Button type="submit" disabled={isLoading} className="w-full">
                  {isLoading ? <LoadingSpinner /> : <><Sparkles className="mr-2 h-4 w-4" /> Generate Quest</>}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        <Card className="sticky top-8 max-h-[calc(100vh-4rem)] overflow-y-auto">
          <CardHeader>
            <CardTitle className="text-2xl">Generated Quest</CardTitle>
            <CardDescription>Your AI-crafted adventure will appear here.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {isLoading && (
              <div className="flex flex-col items-center justify-center h-64">
                <LoadingSpinner size={48} />
                <p className="mt-4 text-muted-foreground">Generating your epic tale...</p>
              </div>
            )}
            {!isLoading && !generatedQuest && (
              <Alert>
                <Zap className="h-4 w-4" />
                <AlertTitle>Ready to Begin?</AlertTitle>
                <AlertDescription>
                  Fill out the quest parameters and click "Generate Quest" to see the magic happen.
                </AlertDescription>
              </Alert>
            )}
            {generatedQuest && (
              <div className="space-y-6 readable-content prose prose-invert max-w-none">
                <h2 className="text-3xl font-bold text-primary">{generatedQuest.title}</h2>
                
                <Separator />
                
                <div>
                  <h3 className="text-xl font-semibold mb-2">Summary</h3>
                  <p>{generatedQuest.summary}</p>
                </div>

                <div>
                  <h3 className="text-xl font-semibold mb-2">Adventure Hooks</h3>
                  <ul className="list-disc pl-5 space-y-1">
                    {generatedQuest.adventureHooks.map((hook, index) => <li key={index}>{hook}</li>)}
                  </ul>
                </div>

                <div>
                  <h3 className="text-xl font-semibold mb-2">Possible Complications</h3>
                  <ul className="list-disc pl-5 space-y-1">
                    {generatedQuest.possibleComplications.map((comp, index) => <li key={index}>{comp}</li>)}
                  </ul>
                </div>

                {generatedQuest.clues && generatedQuest.clues.length > 0 && (
                  <div>
                    <h3 className="text-xl font-semibold mb-2">Clues</h3>
                    <ul className="list-disc pl-5 space-y-1">
                      {generatedQuest.clues.map((clue, index) => <li key={index}>{clue}</li>)}
                    </ul>
                  </div>
                )}

                <div>
                  <h3 className="text-xl font-semibold mb-2">Conclusion</h3>
                  <p>{generatedQuest.conclusion}</p>
                </div>
                
                <PrintButton variant="outline" className="w-full mt-6" />
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
