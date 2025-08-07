
import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { cn } from '@/lib/utils';
import { SidebarProvider, Sidebar, SidebarTrigger, SidebarHeader, SidebarContent, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarInset, SidebarFooter } from '@/components/ui/sidebar';
import { Toaster } from '@/components/ui/toaster';
import Link from 'next/link';
import { Home, FolderKanban, HelpCircle, Settings, SlidersHorizontal } from 'lucide-react';
import { LogoIcon } from '@/components/icons/LogoIcon';
// import { CurrentProjectSubMenu } from '@/components/sidebar/CurrentProjectSubMenu'; // Removed
import { AllProjectsSubMenu } from '@/components/sidebar/AllProjectsSubMenu'; 

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: {
    default: 'QuestForge AI',
    template: '%s | QuestForge AI',
  },
  description: 'Empowering DMs and writers to generate rich, dynamic quests and NPCs using guided AI tools.',
};

const navItems = [
  { href: '/', label: 'Dashboard', icon: Home },
  { href: '/projects', label: 'My QuestForges', icon: FolderKanban },
];

const bottomNavItems = [
  { href: '/ai-settings', label: 'AI Settings', icon: SlidersHorizontal },
  { href: '/settings', label: 'App Settings', icon: Settings },
  { href: '/help', label: 'Help & About', icon: HelpCircle },
];

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={cn(
          geistSans.variable,
          geistMono.variable,
          'antialiased font-sans'
        )}
      >
        <SidebarProvider defaultOpen>
          <Sidebar>
            <SidebarHeader className="p-4 border-b border-sidebar-border">
              <Link href="/" className="flex items-center gap-3" passHref>
                <LogoIcon className="h-8 w-8 text-primary" />
                <h1 className="text-xl font-semibold text-sidebar-foreground group-data-[collapsible=icon]:hidden">
                  QuestForge AI
                </h1>
              </Link>
            </SidebarHeader>
            <SidebarContent className="p-2">
              <SidebarMenu>
                {navItems.map((item) => (
                  <SidebarMenuItem key={item.href}>
                    <Link href={item.href} passHref legacyBehavior>
                      <SidebarMenuButton tooltip={item.label}>
                        <item.icon />
                        <span>{item.label}</span>
                      </SidebarMenuButton>
                    </Link>
                  </SidebarMenuItem>
                ))}
                {/* Dynamically inserted project lists or project-specific sub-menus */}
                <AllProjectsSubMenu />
                {/* <CurrentProjectSubMenu />  Removed as its logic is now in AllProjectsSubMenu */}
              </SidebarMenu>
            </SidebarContent>
            <SidebarFooter className="p-2 mt-auto border-t border-sidebar-border">
              <SidebarMenu>
                 {bottomNavItems.map((item) => (
                    <SidebarMenuItem key={item.href}>
                        <Link href={item.href} passHref legacyBehavior>
                            <SidebarMenuButton tooltip={item.label}>
                                <item.icon />
                                <span>{item.label}</span>
                            </SidebarMenuButton>
                        </Link>
                    </SidebarMenuItem>
                 ))}
              </SidebarMenu>
            </SidebarFooter>
          </Sidebar>
          <SidebarInset>
            <header className="sticky top-0 z-10 flex h-14 items-center gap-4 border-b bg-background/80 px-4 backdrop-blur-md sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6 sm:py-4">
              <SidebarTrigger className="sm:hidden" />
              {/* Breadcrumbs or Page Title can go here */}
            </header>
            <main className="flex-1 p-6 overflow-auto">
              {children}
            </main>
          </SidebarInset>
        </SidebarProvider>
        <Toaster />
      </body>
    </html>
  );
}
