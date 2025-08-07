
'use client';

import React, { useEffect, useState } from 'react';
import { useParams, usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from '@/components/ui/sidebar';
import {
  Briefcase,
  FolderSymlink,
  LayoutDashboard,
  ScrollText,
  Users,
  Skull,
  Swords,
  Zap,
  Network,
  Gift,
  ClipboardList,
  BotMessageSquare,
} from 'lucide-react';

interface Project {
  id: string;
  name: string;
  createdAt: string;
  projectType?: 'Side Quest' | 'Main Quest' | 'Campaign Arc';
  parentCampaignId?: string;
  actTitle?: string;
  campaignName?: string;
  actOrder?: number;
}

const projectTools = [
  { hrefSuffix: 'dashboard', label: 'Project Dashboard', icon: LayoutDashboard },
  { hrefSuffix: 'quest-brainstorm', label: 'Quest Brainstorm', icon: BotMessageSquare },
  { hrefSuffix: 'quest-generator', label: 'Quest Design Studio', icon: ScrollText },
  { hrefSuffix: 'npc-generator', label: 'NPC Generator', icon: Users },
  { hrefSuffix: 'monster-generator', label: 'Monster Generator', icon: Skull },
  { hrefSuffix: 'encounter-builder', label: 'Story Encounter Builder', icon: Swords },
  { hrefSuffix: 'sirr-implementor', label: 'S.I.R.R. Implementor', icon: Zap },
  { hrefSuffix: 'clue-web', label: 'Clue Web', icon: Network },
  { hrefSuffix: 'treasure-generator', label: 'Treasure Generator', icon: Gift },
  { hrefSuffix: 'summary', label: 'Project Summary', icon: ClipboardList },
];

export function AllProjectsSubMenu() {
  const pathname = usePathname();
  const params = useParams();
  const activeProjectId = params.projectId as string | undefined;

  const [allProjects, setAllProjects] = useState<Project[]>([]);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (isClient) {
      const storedProjects = localStorage.getItem('questforge-projects');
      if (storedProjects) {
        try {
          const parsedProjects: Project[] = JSON.parse(storedProjects);
          setAllProjects(
            parsedProjects
              .filter(p => !p.parentCampaignId) // Only top-level projects
              .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
          );
        } catch (error) {
          console.error("Failed to parse projects from localStorage", error);
          setAllProjects([]);
        }
      }
    }
  }, [isClient, pathname]); // Re-fetch if pathname changes to reflect new project creation/deletion

  if (!isClient || allProjects.length === 0) {
    if (isClient && (pathname === '/projects' || pathname.startsWith('/projects/')) && allProjects.length === 0) {
      return (
        <SidebarMenuItem className="mt-1 opacity-80 px-2 group-data-[collapsible=icon]:hidden">
          <div className="flex items-center gap-2 py-1 text-xs font-medium text-sidebar-foreground/60 truncate">
            <span>No QuestForges yet.</span>
          </div>
        </SidebarMenuItem>
      );
    }
    return null;
  }

  return (
    <>
      <SidebarMenuItem className="mt-1 opacity-80 px-2 group-data-[collapsible=icon]:hidden">
        <div className="flex items-center gap-2 py-1 text-xs font-medium text-sidebar-foreground/80 truncate">
          <Briefcase className="h-4 w-4 shrink-0" />
          <span className="truncate">Your QuestForges</span>
        </div>
      </SidebarMenuItem>
      <SidebarMenuItem className="mt-1 h-8 hidden group-data-[collapsible=icon]:flex items-center justify-center">
        <Briefcase className="h-4 w-4 shrink-0 opacity-80" title="Your QuestForges" />
      </SidebarMenuItem>

      {allProjects.map(project => {
        const projectDisplayName = project.actTitle && project.campaignName && typeof project.actOrder === 'number'
          ? `Act ${project.actOrder}: ${project.actTitle}`
          : project.name;
        const isActive = project.id === activeProjectId;

        return (
          <React.Fragment key={project.id}>
            <SidebarMenuItem className="group-data-[collapsible=icon]:ml-0">
              <Link href={`/projects/${project.id}/dashboard`} passHref legacyBehavior>
                <SidebarMenuButton tooltip={projectDisplayName} isActive={isActive}>
                  <FolderSymlink />
                  <span>{projectDisplayName}</span>
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
            {isActive && (
              <div className="ml-3 pl-1 border-l border-sidebar-border/50 group-data-[collapsible=icon]:hidden">
                <SidebarMenu>
                  {projectTools.map(tool => (
                    <SidebarMenuItem key={tool.hrefSuffix} className="ml-1 group-data-[collapsible=icon]:ml-0">
                      <Link href={`/projects/${project.id}/${tool.hrefSuffix}`} passHref legacyBehavior>
                        <SidebarMenuButton 
                            tooltip={tool.label} 
                            size="sm" 
                            className="text-xs"
                            isActive={pathname === `/projects/${project.id}/${tool.hrefSuffix}`}
                        >
                          <tool.icon />
                          <span>{tool.label}</span>
                        </SidebarMenuButton>
                      </Link>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </div>
            )}
          </React.Fragment>
        );
      })}
    </>
  );
}
