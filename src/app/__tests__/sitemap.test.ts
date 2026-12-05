import { getAllProjects } from '@/features/notion/services/project';
import { getAllBlogPosts } from '@/features/notion/services/blog';
import { SITE_URL } from '@/lib/constant';
import sitemap from '../sitemap';

jest.mock('@/i18n/routing', () => ({ routing: { locales: ['en', 'vi'], defaultLocale: 'en' } }));
jest.mock('@/features/notion/services/project', () => ({ getAllProjects: jest.fn() }));
jest.mock('@/features/notion/services/blog', () => ({ getAllBlogPosts: jest.fn() }));

const getAllProjectsMock = jest.mocked(getAllProjects);
const getAllBlogPostsMock = jest.mocked(getAllBlogPosts);

function project(id: string) {
  return {
    id,
    name: id,
    status: 'Published',
    technologies: '',
    features: '',
    imageUrl: '',
    githubFrontendUrl: '',
    githubBackendUrl: '',
    websiteUrl: '',
  };
}

function blogPost(id: string) {
  return { id, title: id, tags: '', status: 'Published', date: '2026-12-02' };
}

describe('sitemap', () => {
  it('lists every static path including /blog for every locale', async () => {
    getAllProjectsMock.mockResolvedValue([]);
    getAllBlogPostsMock.mockResolvedValue([]);

    const urls = (await sitemap()).map((entry) => entry.url);

    expect(urls).toEqual([
      `${SITE_URL}/en`,
      `${SITE_URL}/en/about`,
      `${SITE_URL}/en/projects`,
      `${SITE_URL}/en/blog`,
      `${SITE_URL}/vi`,
      `${SITE_URL}/vi/about`,
      `${SITE_URL}/vi/projects`,
      `${SITE_URL}/vi/blog`,
    ]);
  });

  it('adds one project URL per project per locale', async () => {
    getAllProjectsMock.mockResolvedValue([project('p1'), project('p2')]);
    getAllBlogPostsMock.mockResolvedValue([]);

    const urls = (await sitemap()).map((entry) => entry.url);

    expect(urls).toHaveLength(12);
    expect(urls.slice(8)).toEqual([
      `${SITE_URL}/en/projects/p1`,
      `${SITE_URL}/en/projects/p2`,
      `${SITE_URL}/vi/projects/p1`,
      `${SITE_URL}/vi/projects/p2`,
    ]);
  });

  it('adds one blog URL per post per locale after the project entries', async () => {
    getAllProjectsMock.mockResolvedValue([project('p1')]);
    getAllBlogPostsMock.mockResolvedValue([blogPost('post-1'), blogPost('post-2')]);

    const urls = (await sitemap()).map((entry) => entry.url);

    expect(urls).toHaveLength(14);
    expect(urls.slice(10)).toEqual([
      `${SITE_URL}/en/blog/post-1`,
      `${SITE_URL}/en/blog/post-2`,
      `${SITE_URL}/vi/blog/post-1`,
      `${SITE_URL}/vi/blog/post-2`,
    ]);
  });

  it('sets lastModified to a Date on every entry', async () => {
    getAllProjectsMock.mockResolvedValue([project('p1')]);
    getAllBlogPostsMock.mockResolvedValue([]);

    const entries = await sitemap();

    for (const entry of entries) {
      expect(entry.lastModified).toBeInstanceOf(Date);
    }
  });
});
