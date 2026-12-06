import { useState, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { useCharacter } from "@/store/use-character";
import { CharacterModal } from "@/components/character-modal";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { MessageSquarePlus, CheckCircle2, TrendingUp, Users, UserCircle, ClipboardList, LayoutDashboard } from "lucide-react";
import { useOpenCharacter } from "@/hooks/use-conversations";
import { ConversationList } from "@/components/layout/conversation-list";
import { toast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";

export function AppLayout({ children }: { children: ReactNode }) {
  const location = useRouterState({ select: (s) => s.location.pathname });
  const character = useCharacter((s) => s.getActiveCharacter());
  const [isModalOpen, setIsModalOpen] = useState(false);

  const larryOnlyNav = [
    { title: "Command Center", url: "/command-center", icon: LayoutDashboard },
    { title: "Habit Tracker", url: "/habits", icon: CheckCircle2 },
    { title: "Points / Progress", url: "/progress", icon: TrendingUp },
    { title: "Profile", url: "/profile", icon: UserCircle },
    { title: "Plans", url: "/plans", icon: ClipboardList },
  ];

  const openCharacter = useOpenCharacter();
  const [creating, setCreating] = useState(false);

  // New Conversation: always a new conversation for the current guide; older ones stay in the list.
  const handleNewConversation = async () => {
    if (creating) return;
    setCreating(true);
    try {
      await openCharacter(character.id, { forceNew: true });
    } catch (e) {
      console.error("Failed to create conversation:", e);
      toast({ title: "Could not start a new conversation", description: "Please try again.", variant: "destructive" });
    } finally {
      setCreating(false);
    }
  };

  if (location === "/auth") return <main className="auth-screen agent-larry min-h-screen w-full">{children}</main>;

  // Splash, welcome, sign-in and onboarding screens render without the sidebar.
  if (["/", "/welcome", "/auth", "/onboarding"].includes(location)) {
    return (
      <div className="flex min-h-screen w-full flex-col bg-[#05050A] text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-900/30 via-[#05050A] to-[#05050A] pointer-events-none" />
        <main className="relative z-10 flex flex-1 flex-col min-h-screen">{children}</main>
      </div>
    );
  }

  return (
    <SidebarProvider>
      <div className="flex h-screen w-full bg-[#05050A] text-white relative overflow-hidden">
        {/* Background gradients */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-900/20 via-[#05050A] to-[#05050A] pointer-events-none z-0" />
        <div
          className={`absolute top-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-gradient-to-b ${character.theme.gradient} opacity-[0.03] blur-[100px] pointer-events-none z-0 transition-colors duration-1000`}
        />

        <Sidebar variant="sidebar" className="border-r border-white/5 bg-black/40 backdrop-blur-xl z-20">
          <SidebarContent className="overflow-hidden">
            {/* Conversations section */}
            <SidebarGroup className="pt-4 min-h-0 flex flex-col">
              <SidebarGroupLabel className="text-white/40 font-medium tracking-wider text-xs uppercase">
                Conversations
              </SidebarGroupLabel>
              <SidebarGroupContent className="min-h-0 flex flex-col">
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      onClick={handleNewConversation}
                      disabled={creating}
                      size="lg"
                      className="bg-white/5 hover:bg-white/10 font-medium w-full justify-start"
                      data-testid="button-new-conversation"
                    >
                      <MessageSquarePlus className={character.theme.text} />
                      <span>New Conversation</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
                <ConversationList activePath={location} characterId={character.id} />
              </SidebarGroupContent>
            </SidebarGroup>

            {/* Larry-only productivity nav */}
            {character.id === "Larry" && (
              <SidebarGroup className="shrink-0">
                <SidebarGroupLabel className="text-white/40 font-medium tracking-wider text-xs uppercase">
                  Productivity
                </SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu>
                    {larryOnlyNav.map((item) => {
                      const isActive = location === item.url;
                      return (
                        <SidebarMenuItem key={item.title}>
                          <SidebarMenuButton
                            asChild
                            isActive={isActive}
                            className={`hover:bg-white/5 hover:text-white ${isActive ? "bg-white/10 text-white" : "text-white/60"}`}
                            data-testid={`nav-${item.title.toLowerCase().replace(/\s+/g, "-")}`}
                          >
                            <Link to={item.url}>
                              <item.icon
                                className={`w-4 h-4 ${isActive ? character.theme.text : "opacity-50"}`}
                              />
                              <span>{item.title}</span>
                            </Link>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      );
                    })}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            )}
          </SidebarContent>
        </Sidebar>

        {/* Main content */}
        <div className="flex flex-col flex-1 relative z-10 h-screen w-full overflow-hidden">
          <header className="flex items-center justify-between px-4 py-3 glass-panel rounded-b-none border-t-0 border-x-0 bg-black/20 z-30">
            <div className="flex items-center gap-3">
              <SidebarTrigger
                className="text-white/70 hover:text-white hover:bg-white/10 transition-colors"
                data-testid="button-sidebar-toggle"
              />
            </div>

            <h1 className="font-display font-bold text-xl tracking-[0.2em] uppercase bg-clip-text text-transparent bg-gradient-to-r from-white to-white/70">
              {character.name}
            </h1>

            <Button
              variant="ghost"
              size="icon"
              className={`rounded-full hover:bg-white/10 transition-all shadow-lg ${character.theme.glow}`}
              onClick={() => setIsModalOpen(true)}
              data-testid="button-open-characters"
            >
              <div
                className={`w-8 h-8 rounded-full bg-gradient-to-br ${character.theme.gradient} flex items-center justify-center`}
              >
                <Users className="w-4 h-4 text-white" />
              </div>
            </Button>
          </header>

          <main className="flex-1 overflow-hidden relative flex flex-col">
            {children}
          </main>
        </div>

        <CharacterModal open={isModalOpen} onOpenChange={setIsModalOpen} />
      </div>
    </SidebarProvider>
  );
}
