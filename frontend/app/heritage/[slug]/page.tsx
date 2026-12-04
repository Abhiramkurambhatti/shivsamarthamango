import { notFound } from "next/navigation";
import Heritage from "../Heritage";
import { stories } from "../stories";

export function generateStaticParams() {
  return stories.map(({ slug }) => ({ slug }));
}

export default async function StoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const {slug} = await params;
  if (!stories.some(story => story.slug === slug)) notFound();
  return <Heritage slug={slug} />;
}
