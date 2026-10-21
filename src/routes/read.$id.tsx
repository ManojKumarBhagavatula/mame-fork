import { createFileRoute, notFound } from "@tanstack/react-router";
import { metadata } from "@/services/metadata";
import { SourcePanel } from "@/components/neon/SourcePanel";

export const Route = createFileRoute("/read/$id")({
  loader: async ({ params }) => {
    const t = await metadata.get(params.id);
    if (!t || t.kind !== "manga") throw notFound();
    return t;
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData ? `Read ${loaderData.title} — NEONVERSE` : "Unavailable — NEONVERSE" },
      { name: "description", content: "Find official sources and track your chapter progress." },
      { property: "og:title", content: loaderData ? `Read ${loaderData.title}` : "Unavailable" },
      { property: "og:description", content: "Find official sources and track your chapter progress." },
    ],
  }),
  component: () => <SourcePanel title={Route.useLoaderData()} />,
});
