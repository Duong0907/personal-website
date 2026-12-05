import { notion } from '../notion';
import { getAllBlogPosts, getBlogPostById } from '../blog';

// blog.ts reads NOTION_BLOG_DATASOURCE_ID at import; this hoisted factory runs before that.
jest.mock('../notion', () => {
  process.env.NOTION_BLOG_DATASOURCE_ID = 'ds-blog';

  return { notion: { dataSources: { query: jest.fn() } } };
});
jest.mock('next/cache', () => ({ unstable_cache: jest.fn() }));

const query = jest.mocked(notion.dataSources.query);

function mockResults(results: unknown[]) {
  query.mockResolvedValue({ results } as never);
}

const fullRow = {
  id: 'post-1',
  properties: {
    Title: { title: [{ plain_text: 'Rebuilding my portfolio' }] },
    Tags: { rich_text: [{ plain_text: 'nextjs, notion' }] },
    Status: { select: { name: 'Published' } },
    Date: { date: { start: '2026-12-02' } },
  },
};

const fallbackPost = {
  title: 'Untitled Post',
  tags: '',
  status: 'N/A',
  date: '',
};

describe('getAllBlogPosts', () => {
  it('queries only published rows', async () => {
    mockResults([]);

    await getAllBlogPosts();

    expect(query).toHaveBeenCalledWith(
      expect.objectContaining({
        filter: { property: 'Status', select: { equals: 'Published' }, type: 'select' },
      }),
    );
  });

  it('maps every property of a full row', async () => {
    mockResults([fullRow]);

    await expect(getAllBlogPosts()).resolves.toEqual([
      {
        id: 'post-1',
        title: 'Rebuilding my portfolio',
        tags: 'nextjs, notion',
        status: 'Published',
        date: '2026-12-02',
      },
    ]);
  });

  it('uses fallbacks when the row has no properties key', async () => {
    mockResults([{ id: 'post-2' }]);

    await expect(getAllBlogPosts()).resolves.toEqual([{ id: 'post-2', ...fallbackPost }]);
  });

  it('uses fallbacks when properties exist but are empty', async () => {
    mockResults([
      {
        id: 'post-3',
        properties: {
          Title: { title: [] },
          Tags: { rich_text: [] },
          Status: { select: null },
          Date: { date: null },
        },
      },
    ]);

    await expect(getAllBlogPosts()).resolves.toEqual([{ id: 'post-3', ...fallbackPost }]);
  });

  it('sorts newest-first by date, with missing dates last', async () => {
    mockResults([
      { id: 'old', properties: { Title: { title: [{ plain_text: 'Old' }] }, Date: { date: { start: '2026-11-18' } } } },
      { id: 'nodate', properties: { Title: { title: [{ plain_text: 'No date' }] } } },
      { id: 'new', properties: { Title: { title: [{ plain_text: 'New' }] }, Date: { date: { start: '2026-12-02' } } } },
    ]);

    const posts = await getAllBlogPosts();

    expect(posts.map((post) => post.id)).toEqual(['new', 'old', 'nodate']);
  });

  it('returns an empty list and logs when the query fails', async () => {
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
    query.mockRejectedValue(new Error('rate limited'));

    await expect(getAllBlogPosts()).resolves.toEqual([]);
    expect(consoleError).toHaveBeenCalledWith('Error fetching blog posts from Notion:', expect.any(Error));
  });
});

describe('getBlogPostById', () => {
  it('returns the post with the matching id', async () => {
    mockResults([fullRow, { id: 'post-2' }]);

    await expect(getBlogPostById('post-1')).resolves.toEqual(
      expect.objectContaining({ id: 'post-1', title: 'Rebuilding my portfolio' }),
    );
  });

  it('returns undefined when no post has the id', async () => {
    mockResults([fullRow]);

    await expect(getBlogPostById('missing')).resolves.toBeUndefined();
  });
});
