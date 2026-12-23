import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function ProjectNotFound() {
  return (
    <main className="story-not-found">
      <p className="label muted">Project story · 404</p>
      <h1>This page is still a blank page.</h1>
      <p>The story might have moved, or it may not be in the collection yet.</p>
      <Link className="text-btn" href="/#index">
        <ArrowLeft size={14} aria-hidden="true" /> Back to the projects
      </Link>
    </main>
  );
}
