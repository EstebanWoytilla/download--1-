'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Zap, ShieldAlert, ChevronsRight, AlertTriangle, CheckCircle2, HelpCircle } from "lucide-react";
import { Badge } from '@/components/ui/badge';
import type { Metadata } from 'next';

// Metadata can't be used in client components directly.
// export const metadata: Metadata = {
//   title: 'Encounter Generator',
// };

interface EncounterTemplate {
  id: string;
  title: string;
  sirrType: 'Shift' | 'Impose' | 'Raise' | 'Resolve';
  description: string;
  elements: string[];
  example: string;
}

const encounterTemplates: EncounterTemplate[] = [
  {
    id: 'shift-weather',
    title: 'Sudden Weather Shift',
    sirrType: 'Shift',
    description: 'The environment dramatically changes, affecting visibility, movement, or available cover.',
    elements: ['Heavy fog rolls in', 'Sudden blizzard', 'Flash flood', 'Magical darkness'],
    example: 'As the party enters the ancient ruins, a thick, unnatural fog quickly envelops the area, reducing visibility to 5 feet and muffling sounds. Creatures accustomed to the fog gain an advantage on stealth checks.'
  },
  {
    id: 'impose-reinforcements',
    title: 'Unexpected Reinforcements',
    sirrType: 'Impose',
    description: 'New adversaries arrive mid-encounter, complicating the situation and potentially changing enemy tactics.',
    elements: ['Hidden sentries join the fray', 'A monster\'s call summons allies', 'Enemies arrive from an unexpected direction'],
    example: 'Just as the adventurers gain the upper hand against the goblin skirmishers, a horn blows in the distance. A moment later, a hobgoblin captain and two heavily armored bugbears charge in from a hidden passage.'
  },
  {
    id: 'raise-ticking-clock',
    title: 'Ticking Clock Hazard',
    sirrType: 'Raise',
    description: 'The stakes are heightened by a time-sensitive threat or objective that demands immediate attention.',
    elements: ['Collapsing structure', 'A ritual nears completion', 'A prisoner is about to be executed', 'A magical ward is failing'],
    example: 'While battling the cultists, the party notices the large arcane crystal in the center of the room pulsing with dangerous energy. An NPC ally shouts, "We have to stop the ritual before the crystal explodes!" They have 3 rounds.'
  },
  {
    id: 'resolve-environmental-aid',
    title: 'Environmental Boon',
    sirrType: 'Resolve',
    description: 'A change in the environment or a discovered element offers a new path to victory or a significant advantage.',
    elements: ['A weakened pillar can be toppled', 'A hidden lever deactivates traps', 'A friendly creature intervenes', 'A powerful artifact is revealed'],
    example: 'Cornered by the stone golem, the wizard spots a series of ancient glyphs on a nearby wall. A quick arcana check reveals they can be activated to temporarily paralyze constructs in the room, offering a chance to escape or regroup.'
  },
  {
    id: 'shift-terrain',
    title: 'Dynamic Terrain Alteration',
    sirrType: 'Shift',
    description: 'The battlefield itself transforms, creating new obstacles or opportunities.',
    elements: ['Earthquake opens fissures', 'Illusory floor disappears', 'Rising water levels', 'Platforms begin to move or crumble'],
    example: 'During the fight in the cavern, a tremor shakes the ground. A section of the floor crumbles away, revealing a chasm, while stalactites fall from the ceiling, creating difficult terrain and potential hazards.'
  },
  {
    id: 'impose-curse',
    title: 'Sudden Magical Affliction',
    sirrType: 'Impose',
    description: 'A magical trap or enemy ability inflicts a debilitating curse or condition on one or more party members.',
    elements: ['Curse of Weakness', 'Magical Silence', 'Forced Polymorph', 'Illusory Fear'],
    example: 'As the rogue attempts to disarm the chest, a spectral hand lashes out, touching them. They must succeed on a Wisdom saving throw or be afflicted by a curse that imposes disadvantage on all attack rolls for the next hour.'
  },
];

const sirrColors = {
  Shift: 'bg-blue-500 hover:bg-blue-600',
  Impose: 'bg-red-500 hover:bg-red-600',
  Raise: 'bg-yellow-500 hover:bg-yellow-600 text-slate-800',
  Resolve: 'bg-green-500 hover:bg-green-600',
};

const sirrIcons = {
  Shift: AlertTriangle,
  Impose: ShieldAlert,
  Raise: ChevronsRight,
  Resolve: CheckCircle2,
};

export default function EncounterGeneratorPage() {
  const [activeFilter, setActiveFilter] = useState<'All' | EncounterTemplate['sirrType']>('All');

  const filteredTemplates = activeFilter === 'All'
    ? encounterTemplates
    : encounterTemplates.filter(template => template.sirrType === activeFilter);

  return (
    <div className="container mx-auto py-8">
      <Card className="mb-8 shadow-xl">
        <CardHeader>
          <div className="flex items-center gap-3">
            <Zap className="h-8 w-8 text-primary" />
            <CardTitle className="text-3xl">S.I.R.R. Encounter Generator</CardTitle>
          </div>
          <CardDescription>
            Explore pre-baked encounter templates incorporating S.I.R.R. (Shift, Impose, Raise, Resolve) dynamics to make your encounters more engaging and unpredictable.
          </CardDescription>
        </CardHeader>
        <CardContent>
           <div className="flex items-center space-x-2 mb-6 pb-4 border-b">
            <span className="text-sm font-medium text-muted-foreground">Filter by S.I.R.R. type:</span>
            {(['All', 'Shift', 'Impose', 'Raise', 'Resolve'] as const).map(type => (
              <Button
                key={type}
                variant={activeFilter === type ? 'default' : 'outline'}
                size="sm"
                onClick={() => setActiveFilter(type)}
                className={activeFilter === type && type !== 'All' ? sirrColors[type as EncounterTemplate['sirrType']] : ''}
              >
                {type}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {filteredTemplates.length > 0 ? (
        <Accordion type="single" collapsible className="w-full space-y-4">
          {filteredTemplates.map((template) => {
            const IconComponent = sirrIcons[template.sirrType];
            return (
              <AccordionItem value={template.id} key={template.id} className="bg-card border border-border rounded-lg shadow-md overflow-hidden">
                <AccordionTrigger className={`p-6 hover:no-underline hover:bg-muted/50 ${sirrColors[template.sirrType]} text-primary-foreground`}>
                  <div className="flex items-center gap-3 w-full">
                    <IconComponent className="h-6 w-6 shrink-0" />
                    <span className="text-xl font-semibold flex-grow text-left">{template.title}</span>
                    <Badge variant="secondary" className="ml-auto shrink-0">{template.sirrType}</Badge>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="p-6 bg-background">
                  <p className="text-muted-foreground mb-4">{template.description}</p>
                  <div className="mb-4">
                    <h4 className="font-semibold mb-2 text-primary">Key Elements:</h4>
                    <ul className="list-disc list-inside space-y-1 text-sm">
                      {template.elements.map((el, i) => <li key={i}>{el}</li>)}
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2 text-primary">Example Scenario:</h4>
                    <p className="text-sm italic p-3 bg-muted rounded-md">{template.example}</p>
                  </div>
                </AccordionContent>
              </AccordionItem>
            );
          })}
        </Accordion>
      ) : (
        <Card>
          <CardContent className="py-10 flex flex-col items-center justify-center text-center">
            <HelpCircle className="w-16 h-16 text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold mb-2">No Templates Found</h3>
            <p className="text-muted-foreground">
              No encounter templates match the current filter. Try selecting a different S.I.R.R. type.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
