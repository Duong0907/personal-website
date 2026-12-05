import { render, screen } from '@testing-library/react';
import { TagList } from '..';

describe('TagList', () => {
  it('renders one pill per tag', () => {
    render(<TagList tags="nextjs, notion" />);

    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual(['nextjs', 'notion']);
  });

  it('renders nothing when there are no tags', () => {
    const { container } = render(<TagList tags="" />);

    expect(container).toBeEmptyDOMElement();
  });
});
