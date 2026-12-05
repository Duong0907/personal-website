import { render, screen } from '@testing-library/react';
import { useFormatter } from 'next-intl';
import type { BlogPost } from '@/interfaces/blog';
import { splitTags } from '../../tags';
import { BlogList } from '..';

jest.mock('next-intl', () => ({
  useTranslations: () => (key: string) => key,
  useFormatter: jest.fn(),
}));

function post(overrides: Partial<BlogPost> = {}): BlogPost {
  return {
    id: 'post-1',
    title: 'Rebuilding my portfolio',
    tags: 'nextjs, notion',
    status: 'Published',
    date: '2026-12-02',
    ...overrides,
  };
}

describe('splitTags', () => {
  it('splits, trims and drops empty entries', () => {
    expect(splitTags(' nextjs, ,notion ')).toEqual(['nextjs', 'notion']);
  });
});

describe('BlogList', () => {
  let mockDateTime: jest.Mock;

  beforeEach(() => {
    mockDateTime = jest.fn(() => 'FORMATTED_DATE');
    jest.mocked(useFormatter).mockReturnValue({ dateTime: mockDateTime } as never);
  });

  it('renders each post as a link to its page', () => {
    render(<BlogList posts={[post(), post({ id: 'post-2', title: 'Second post' })]} />);

    expect(screen.getByRole('link', { name: 'Rebuilding my portfolio' })).toHaveAttribute('href', '/blog/post-1');
    expect(screen.getByRole('link', { name: 'Second post' })).toHaveAttribute('href', '/blog/post-2');
  });

  it('renders the formatted date pinned to UTC', () => {
    render(<BlogList posts={[post()]} />);

    expect(screen.getByText('FORMATTED_DATE')).toBeInTheDocument();
    expect(mockDateTime).toHaveBeenCalledWith(expect.any(Date), expect.objectContaining({ timeZone: 'UTC' }));
  });

  it('renders tags as pills', () => {
    render(<BlogList posts={[post()]} />);

    expect(screen.getByText('nextjs')).toBeInTheDocument();
    expect(screen.getByText('notion')).toBeInTheDocument();
  });

  it('renders no tag pills for a post with empty tags', () => {
    render(<BlogList posts={[post({ tags: '' })]} />);

    expect(screen.getAllByRole('listitem')).toHaveLength(1);
  });

  it('renders no time element for a post with an empty date', () => {
    const { container } = render(<BlogList posts={[post({ date: '' })]} />);

    expect(container.querySelector('time')).toBeNull();
  });

  it('renders the empty message when there are no posts', () => {
    render(<BlogList posts={[]} />);

    expect(screen.getByText('empty')).toBeInTheDocument();
  });

  it('renders a list when there are posts', () => {
    const { container } = render(<BlogList posts={[post()]} />);

    expect(container.firstChild?.nodeName).toBe('UL');
  });
});
