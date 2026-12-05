import { render, screen } from '@testing-library/react';
import { getTranslations } from 'next-intl/server';
import { getAllBlogPosts } from '@/features/notion/services/blog';
import { BlogList } from '@/features/blog/blog-list';
import BlogPage from '../page';

jest.mock('next-intl/server', () => ({ getTranslations: jest.fn() }));
jest.mock('@/features/notion/services/blog', () => ({ getAllBlogPosts: jest.fn() }));
jest.mock('@/features/blog/blog-list', () => ({ BlogList: jest.fn() }));

const posts = [
  { id: 'p1', title: 'One', tags: '', status: 'Published', date: '2026-12-02' },
  { id: 'p2', title: 'Two', tags: '', status: 'Published', date: '2026-11-18' },
];

beforeEach(() => {
  jest.mocked(getTranslations).mockResolvedValue(((key: string) => key) as never);
  jest.mocked(getAllBlogPosts).mockResolvedValue(posts);
});

describe('BlogPage', () => {
  it('renders the header from the blog messages', async () => {
    render(await BlogPage());

    expect(getTranslations).toHaveBeenCalledWith('blog');
    expect(screen.getByRole('heading', { level: 1, name: 'title' })).toBeInTheDocument();
    expect(screen.getByText('description')).toBeInTheDocument();
  });

  it('passes the published posts to the list', async () => {
    render(await BlogPage());

    expect(jest.mocked(BlogList).mock.calls[0][0]).toEqual({ posts });
  });
});
