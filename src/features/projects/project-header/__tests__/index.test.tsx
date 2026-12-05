import { render, screen } from '@testing-library/react';
import type { Project } from '@/interfaces/project';
import { ProjectHeader } from '..';

jest.mock('@/features/projects/project-card', () => ({ ProjectLinks: () => 'project-links' }));
jest.mock('@/features/projects/tech-list', () => ({ TechList: () => 'tech-list' }));

const project: Project = {
  id: 'p1',
  name: 'Portfolio',
  status: 'Published',
  technologies: 'Next.js, Notion',
  features: 'Notion CMS, i18n',
  imageUrl: '',
  githubFrontendUrl: 'https://github.com/me/portfolio',
  githubBackendUrl: '',
  websiteUrl: 'https://portfolio.dev',
};

describe('ProjectHeader', () => {
  it('renders the project name as a heading', () => {
    render(<ProjectHeader project={project} />);

    expect(screen.getByRole('heading', { level: 1, name: 'Portfolio' })).toBeInTheDocument();
  });

  it('renders the summary, stack and links', () => {
    const { container } = render(<ProjectHeader project={project} />);

    expect(screen.getByText('Notion CMS, i18n')).toBeInTheDocument();
    expect(container).toHaveTextContent('tech-list');
    expect(container).toHaveTextContent('project-links');
  });

  it('omits the summary line when it is N/A', () => {
    render(<ProjectHeader project={{ ...project, features: 'N/A' }} />);

    expect(screen.queryByText('N/A')).not.toBeInTheDocument();
  });
});
