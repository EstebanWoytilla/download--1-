import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight, FolderKanban, Sparkles } from "lucide-react";
import Link from "next/link";
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Welcome to QuestForge AI',
};

export default function DashboardPage() {
  return (
    <div className="container mx-auto py-8">
      <header className="mb-12 text-center">
        <h1 className="text-5xl font-bold mb-4 text-primary">Welcome to QuestForge AI</h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Your ultimate companion for crafting unforgettable tabletop roleplaying experiences.
          Manage your QuestForges and generate quests, NPCs, encounters, and clue webs with the power of AI.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
        <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300 flex flex-col">
          <CardHeader>
            <div className="flex items-center gap-4 mb-2">
              <FolderKanban className="w-8 h-8 text-accent" />
              <CardTitle className="text-2xl">Manage Your QuestForges</CardTitle>
            </div>
            <CardDescription>
              Create, organize, and dive into your different campaigns or questlines. Each QuestForge keeps its own set of tools and generated content.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-grow">
            <p className="text-sm">
              Click below to view your existing QuestForges or to start a new one. This is your central hub for all your creative projects.
            </p>
          </CardContent>
          <CardFooter>
            <Link href="/projects" passHref legacyBehavior>
              <Button variant="outline" className="w-full group">
                Go to My QuestForges
                <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </CardFooter>
        </Card>
        <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300 flex flex-col">
          <CardHeader>
            <div className="flex items-center gap-4 mb-2">
              <Sparkles className="w-8 h-8 text-accent" />
              <CardTitle className="text-2xl">AI-Powered Generation Tools</CardTitle>
            </div>
            <CardDescription>
              Within each QuestForge, leverage powerful AI tools to generate quests, NPCs, encounters, and build intricate clue webs.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-grow">
            <p className="text-sm">
             Select a QuestForge to access its dedicated suite of creative tools, designed to streamline your world-building and adventure design.
            </p>
          </CardContent>
          <CardFooter>
            <Link href="/projects" passHref legacyBehavior>
              <Button variant="outline" className="w-full group">
                Explore Tools via QuestForges
                <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </CardFooter>
        </Card>
      </div>

      <section className="mt-16 py-12 bg-card rounded-lg shadow-md">
        <div className="container mx-auto text-center">
          <h2 className="text-3xl font-semibold mb-6 text-primary">Ready to Forge Your Legend?</h2>
          <p className="text-lg text-muted-foreground mb-8 max-w-xl mx-auto">
            Begin by creating or selecting a QuestForge. Let QuestForge AI handle the heavy lifting so you can focus on the story.
          </p>
          <Link href="/projects" passHref legacyBehavior>
            <Button size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90">
              Start a New QuestForge <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
