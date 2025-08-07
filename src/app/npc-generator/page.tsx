'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { generateNpc, type GenerateNpcInput, type GenerateNpcOutput } from '@/ai/flows/generate-npc';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { PrintButton } from '@/components/shared/PrintButton';
import Image from 'next/image';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Users, Palette, Sparkles } from 'lucide-react';
import type { Metadata } from 'next';

// Metadata can't be used in client components directly.
// export const metadata: Metadata = {
//   title: 'NPC Generator',
// };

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


export default function NpcGeneratorPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [generatedNpc, setGeneratedNpc] = useState<GenerateNpcOutput | null>(null);
  const { toast } = useToast();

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
    setGeneratedNpc(null);
    try {
      const input: GenerateNpcInput = data;
      const result = await generateNpc(input);
      setGeneratedNpc(result);
      toast({
        title: "NPC Generated!",
        description: "A new character has entered the stage.",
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

  return (
    <div className="container mx-auto py-8">
      <Card className="mb-8 shadow-xl">
        <CardHeader>
          <div className="flex items-center gap-3">
            <Users className="h-8 w-8 text-primary" />
            <CardTitle className="text-3xl">AI NPC Generator</CardTitle>
          </div>
          <CardDescription>
            Create detailed Non-Player Characters with AI-generated traits, backstories, and even a unique portrait.
          </CardDescription>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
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
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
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
                      <Select onValueChange={(value) => field.onChange(field.value ? `${field.value}, ${value}`: value)} >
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
                       <Select onValueChange={(value) => field.onChange(value)} >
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
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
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
                  {isLoading ? <LoadingSpinner /> : <><Sparkles className="mr-2 h-4 w-4" /> Generate NPC</>}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        <Card className="sticky top-8 max-h-[calc(100vh-4rem)] overflow-y-auto">
          <CardHeader>
            <CardTitle className="text-2xl">Generated NPC</CardTitle>
            <CardDescription>Your newly crafted character will appear here.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {isLoading && (
              <div className="flex flex-col items-center justify-center h-64">
                <LoadingSpinner size={48} />
                <p className="mt-4 text-muted-foreground">Crafting your character...</p>
              </div>
            )}
            {!isLoading && !generatedNpc && (
               <Alert>
                <Palette className="h-4 w-4" />
                <AlertTitle>Ready to Create?</AlertTitle>
                <AlertDescription>
                  Fill out the NPC parameters and click "Generate NPC" to bring them to life.
                </AlertDescription>
              </Alert>
            )}
            {generatedNpc && (
              <div className="space-y-6 readable-content prose prose-invert max-w-none">
                {generatedNpc.portraitDataUri && (
                  <div className="mb-6 aspect-square relative w-full max-w-md mx-auto rounded-lg overflow-hidden shadow-lg border border-accent">
                    <Image
                      src={generatedNpc.portraitDataUri}
                      alt="Generated NPC Portrait"
                      layout="fill"
                      objectFit="cover"
                      data-ai-hint="character portrait"
                    />
                  </div>
                )}
                <div>
                  <h3 className="text-xl font-semibold mb-2">NPC Details</h3>
                  <p className="whitespace-pre-wrap">{generatedNpc.npcDetails}</p>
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
