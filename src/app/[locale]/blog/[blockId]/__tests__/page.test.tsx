import { render, screen } from '@testing-library/react';
import { notFound } from 'next/navigation';
import { getNotionPage } from '@/features/notion/services/page';
import { getAllBlogPosts, getBlogPostById } from '@/features/notion/services/blog';
import type { BlogPost } from '@/interfaces/blog';
import BlogPostPage, { generateMetadata, generateStaticParams } from '../page';

jest.mock('next/navigation', () => ({ notFound: jest.fn() }));
jest.mock('@/features/notion/services/page', () => ({ getNotionPage: jest.fn() }));
jest.mock('@/features/notion/services/blog', () => ({ getAllBlogPosts: jest.fn(), getBlogPostById: jest.fn() }));
jest.mock('@/features/blog/reading-time', () => ({ getReadingMinutes: () => 3 }));
jest.mock('@/features/blog/blog-post-header', () => ({ BlogPostHeader: () => 'blog-post-header' }));
jest.mock('@/components/shared/back-button', () => ({ BackButton: () => 'back-button' }));
jest.mock('@/components/shared/back-to-top-button', () => ({ GoToTop: () => 'go-to-top' }));
jest.mock('@/features/contact/contact-cta', () => ({ ContactCta: () => 'contact-cta' }));
jest.mock('@/features/comment/comment', () => ({ Comments: () => 'comments' }));
jest.mock('next/dynamic', () => ({
  __esModule: true,
  default: () =>
    function MockNotionPageRenderer({ recordMap }: { recordMap: { id: string } }) {
      return `notion-page-renderer:${recordMap.id}`;
    },
}));

beforeEach(() => {
  jest.mocked(notFound).mockImplementation(() => {
    throw new Error('NEXT_NOT_FOUND');
  });
});

function post(id: string, title = id): BlogPost {
  return { id, title, tags: '', status: 'Published', date: '2026-12-02' };
}

describe('generateStaticParams', () => {
  it('returns one blockId per published post', async () => {
    jest.mocked(getAllBlogPosts).mockResolvedValue([post('b1'), post('b2')]);

    await expect(generateStaticParams()).resolves.toEqual([{ blockId: 'b1' }, { blockId: 'b2' }]);
  });
});

describe('BlogPostPage', () => {
  beforeEach(() => {
    jest.mocked(getBlogPostById).mockResolvedValue(undefined);
  });

  it('loads the Notion page and renders the header and navigation', async () => {
    jest.mocked(getNotionPage).mockResolvedValue({ id: 'record' } as never);
    jest.mocked(getBlogPostById).mockResolvedValue(post('b1', 'Rebuilding my portfolio'));

    const { container } = render(await BlogPostPage({ params: Promise.resolve({ blockId: 'b1' }) }));

    expect(getNotionPage).toHaveBeenCalledWith('b1');
    expect(getBlogPostById).toHaveBeenCalledWith('b1');
    expect(container).toHaveTextContent('back-button');
    expect(container).toHaveTextContent('blog-post-header');
    expect(container).toHaveTextContent('notion-page-renderer:record');
    expect(container).toHaveTextContent('contact-cta');
    expect(container).toHaveTextContent('comments');
    expect(container).toHaveTextContent('go-to-top');
  });

  it('returns 404 when the Notion page cannot be loaded', async () => {
    jest.mocked(getNotionPage).mockResolvedValue(null);

    await expect(BlogPostPage({ params: Promise.resolve({ blockId: 'missing' }) })).rejects.toThrow('NEXT_NOT_FOUND');
  });

  it('renders the body without a header when the post is unknown', async () => {
    jest.mocked(getNotionPage).mockResolvedValue({ id: 'record' } as never);

    const { container } = render(await BlogPostPage({ params: Promise.resolve({ blockId: 'b1' }) }));

    expect(container).toHaveTextContent('notion-page-renderer:record');
    expect(container).not.toHaveTextContent('blog-post-header');
  });
});

describe('generateMetadata', () => {
  it('builds title, description, Open Graph and Twitter tags from the post', async () => {
    jest.mocked(getBlogPostById).mockResolvedValue(post('p1', 'Rebuilding my portfolio'));

    const params = Promise.resolve({ locale: 'vi', blockId: 'p1' });

    await expect(generateMetadata({ params })).resolves.toEqual({
      title: 'Rebuilding my portfolio | Duong Phan',
      description: 'Rebuilding my portfolio',
      openGraph: {
        title: 'Rebuilding my portfolio | Duong Phan',
        description: 'Rebuilding my portfolio',
        type: 'article',
        locale: 'vi',
      },
      twitter: {
        card: 'summary_large_image',
        title: 'Rebuilding my portfolio | Duong Phan',
        description: 'Rebuilding my portfolio',
      },
    });
    expect(getBlogPostById).toHaveBeenCalledWith('p1');
  });

  it('returns empty metadata when the post is unknown', async () => {
    jest.mocked(getBlogPostById).mockResolvedValue(undefined);

    await expect(generateMetadata({ params: Promise.resolve({ locale: 'vi', blockId: 'p1' }) })).resolves.toEqual({});
  });
});
