import { render, screen } from '@testing-library/react';
import { Display } from '../Display';

describe('Display', () => {
  it('renders the value', () => {
    render(<Display value="42" />);
    expect(screen.getByTestId('display-value')).toHaveTextContent('42');
  });

  it('renders error message when provided', () => {
    render(<Display value="0" error="division by zero" />);
    expect(screen.getByText('division by zero')).toBeInTheDocument();
  });

  it('does not render error element when error is null', () => {
    render(<Display value="5" error={null} />);
    expect(screen.queryByText(/error/i)).not.toBeInTheDocument();
  });
});
