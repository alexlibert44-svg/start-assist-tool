import { createFileRoute } from "@tanstack/react-router";
import { CommandCenter } from "@/components/command-center";
import { LarryOnlyRoute } from "@/components/larry-only";
import { useCharacterConversations } from "@/hooks/use-conversations";

export const Route = createFileRoute("/_authenticated/command-center")({
  head: () => ({
    meta: [
      { title: "Larry Command Center — Your Time with Larry AI" },
      { name: "description", content: "Review your saved progress, points, tasks, today's schedule and active plan." },
      { property: "og:title", content: "Larry Command Center — Your Time with Larry AI" },
      { property: "og:description", content: "Review your saved progress, points, tasks, today's schedule and active plan." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <LarryOnlyRoute component={CommandCenterPage} />,
});

function CommandCenterPage() {
  const { data: conversations } = useCharacterConversations("Larry");
  const planningStarted = conversations?.some((conversation) => conversation.metadata?.["planning"] === "first_week") ?? false;

  return (
    <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6">
      <div className="mx-auto w-full max-w-5xl">
        <CommandCenter planningStarted={planningStarted} />
      </div>
    </div>
  );
}