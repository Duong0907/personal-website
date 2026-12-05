import { Typography } from '@/components/ui/typography';
import { ProjectLinks } from '../project-card';
import { TechList } from '../tech-list';
import type { Project } from '@/interfaces/project';

// Matches react-notion-x's .notion-full-width padding so header and body share one left edge.
export function ProjectHeader({ project }: { project: Project }) {
  return (
    <header className="mb-10 flex w-full flex-col gap-4 px-[min(96px,8vw)]">
      <Typography variant="h1" weight="bold">
        {project.name}
      </Typography>
      {project.features !== 'N/A' && (
        <Typography variant="body" weight="light" className="text-xl">
          {project.features}
        </Typography>
      )}
      <TechList technologies={project.technologies} />
      <ProjectLinks
        githubFrontendUrl={project.githubFrontendUrl}
        githubBackendUrl={project.githubBackendUrl}
        websiteUrl={project.websiteUrl}
      />
    </header>
  );
}
