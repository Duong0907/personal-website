import { render, screen } from '@testing-library/react';
import { useFormatter } from 'next-intl';
import type { BlogPost } from '@/interfaces/blog';
import { BlogPostHeader } from '..';

jest.mock('next-intl', () => ({
  useTranslations: () => (key: string) => key,
  useFormatter: jest.fn(),
}));

const post: BlogPost = {
  id: 'post-1',
  title: 'Rebuilding my portfolio',
  tags: 'nextjs, notion',
  status: 'Published',
  date: '2026-12-02',
};

describe('BlogPostHeader', () => {
  let mockDateTime: jest.Mock;

  beforeEach(() => {
    mockDateTime = jest.fn(() => 'FORMATTED_DATE');
    jest.mocked(useFormatter).mockReturnValue({ dateTime: mockDateTime } as never);
  });

  it('renders the post title as a heading', () => {
    render(<BlogPostHeader post={post} readingMinutes={3} />);

    expect(screen.getByRole('heading', { level: 1, name: 'Rebuilding my portfolio' })).toBeInTheDocument();
  });

  it('renders the formatted date pinned to UTC', () => {
    render(<BlogPostHeader post={post} readingMinutes={3} />);

    expect(screen.getByText('FORMATTED_DATE')).toBeInTheDocument();
    expect(mockDateTime).toHaveBeenCalledWith(expect.any(Date), expect.objectContaining({ timeZone: 'UTC' }));
  });

  it('renders tags with a # prefix', () => {
    render(<BlogPostHeader post={post} readingMinutes={3} />);

    expect(screen.getByText('#nextjs #notion')).toBeInTheDocument();
  });

  it('renders the reading-time label', () => {
    render(<BlogPostHeader post={post} readingMinutes={3} />);

    expect(screen.getByText('readingTime')).toBeInTheDocument();
  });

  it('renders no tags for a post with empty tags', () => {
    const { container } = render(<BlogPostHeader post={{ ...post, tags: '' }} readingMinutes={3} />);

    expect(container.textContent).not.toContain('#');
  });

  it('omits the date for a post with an empty date', () => {
    render(<BlogPostHeader post={{ ...post, date: '' }} readingMinutes={3} />);

    expect(screen.queryByText('FORMATTED_DATE')).not.toBeInTheDocument();
  });
});
