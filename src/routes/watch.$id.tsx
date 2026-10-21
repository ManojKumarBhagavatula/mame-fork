import { createFileRoute, notFound } from "@tanstack/react-router";
import { metadata } from "@/services/metadata";
import { SourcePanel } from "@/components/neon/SourcePanel";

export const Route = createFileRoute("/watch/$id")({
  loader: async ({ params }) => {
    const t = await metadata.get(params.id);
    if (!t || t.kind !== "anime") throw notFound();
    return t;
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData ? `Watch ${loaderData.title} — NEONVERSE` : "Unavailable — NEONVERSE" },
      { name: "description", content: "Find official sources and track your episode progress." },
      { property: "og:title", content: loaderData ? `Watch ${loaderData.title}` : "Unavailable" },
      { property: "og:description", content: "Find official sources and track your episode progress." },
    ],
  }),
  component: () => <SourcePanel title={Route.useLoaderData()} />,
});
