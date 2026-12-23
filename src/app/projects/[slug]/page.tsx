import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PROJECTS, getProjectBySlug } from "@/lib/data";
import ProjectStoryPage from "@/components/stories/ProjectStoryPage";

type Props = PageProps<"/projects/[slug]">;

export function generateStaticParams() {
  return PROJECTS.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return { title: "Project story not found · Avanthika K S" };
  return {
    title: `${project.title} — Project story by Avanthika K S`,
    description: project.lede,
    openGraph: {
      title: `${project.title} — Avanthika K S`,
      description: project.lede,
      ...(project.coverImage ? { images: [project.coverImage.src] } : {}),
      type: "article",
    },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) notFound();

  return <ProjectStoryPage project={project} />;
}
