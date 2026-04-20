import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Calculator } from '../Calculator';
import * as api from '../../api/calculator';
import { vi } from 'vitest';

vi.mock('../../api/calculator');

const display = () => screen.getByTestId('display-value');

describe('Calculator', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders with initial display of 0', () => {
    render(<Calculator />);
    expect(display()).toHaveTextContent('0');
  });

  it('updates display when digits are pressed', () => {
    render(<Calculator />);
    fireEvent.click(screen.getByText('5'));
    fireEvent.click(screen.getByText('3'));
    expect(display()).toHaveTextContent('53');
  });

  it('clears display when C is pressed', () => {
    render(<Calculator />);
    fireEvent.click(screen.getByText('7'));
    fireEvent.click(screen.getByText('C'));
    expect(display()).toHaveTextContent('0');
  });

  it('calls calculate API and shows result on equals', async () => {
    vi.mocked(api.calculate).mockResolvedValueOnce(8);

    render(<Calculator />);
    fireEvent.click(screen.getByText('5'));
    fireEvent.click(screen.getByText('+'));
    fireEvent.click(screen.getByText('3'));
    fireEvent.click(screen.getByText('='));

    await waitFor(() => {
      expect(display()).toHaveTextContent('8');
    });

    expect(api.calculate).toHaveBeenCalledWith({
      operation: 'add',
      operand_a: 5,
      operand_b: 3,
    });
  });

  it('shows error message when API returns an error', async () => {
    vi.mocked(api.calculate).mockRejectedValueOnce(new Error('division by zero'));

    render(<Calculator />);
    fireEvent.click(screen.getByText('5'));
    fireEvent.click(screen.getByText('÷'));
    fireEvent.click(screen.getByText('='));

    await waitFor(() => {
      expect(screen.getByText('division by zero')).toBeInTheDocument();
    });
  });

  it('calls sqrt API for unary operation', async () => {
    vi.mocked(api.calculate).mockResolvedValueOnce(4);

    render(<Calculator />);
    fireEvent.click(screen.getByText('1'));
    fireEvent.click(screen.getByText('6'));
    fireEvent.click(screen.getByText('√'));

    await waitFor(() => {
      expect(display()).toHaveTextContent('4');
    });

    expect(api.calculate).toHaveBeenCalledWith({
      operation: 'sqrt',
      operand_a: 16,
    });
  });
});
