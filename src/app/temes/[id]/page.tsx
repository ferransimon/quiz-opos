import { notFound } from "next/navigation";
import { TOPICS, TOPIC_BY_ID } from "@/data/topics";
import { TopicDetail } from "./TopicDetail";

export const dynamicParams = false;

export function generateStaticParams() {
  return TOPICS.map((t) => ({ id: t.id }));
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!TOPIC_BY_ID[id]) notFound();
  return <TopicDetail id={id} />;
}
