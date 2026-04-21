import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { Calculator } from '../Calculator';
import * as api from '../../api/calculator';
import { vi } from 'vitest';

vi.mock('../../api/calculator');

const display = () => screen.getByTestId('display-value');
const keypad = () => within(screen.getByTestId('keypad'));
const press = (label: string) => fireEvent.click(keypad().getByText(label));

describe('Calculator', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('renders with initial display of 0', () => {
    render(<Calculator />);
    expect(display()).toHaveTextContent('0');
  });

  it('updates display when digits are pressed', () => {
    render(<Calculator />);
    press('5');
    press('3');
    expect(display()).toHaveTextContent('53');
  });

  it('clears display when C is pressed', () => {
    render(<Calculator />);
    press('7');
    press('C');
    expect(display()).toHaveTextContent('0');
  });

  it('shows expression being built up', () => {
    render(<Calculator />);
    press('5');
    press('+');
    // Expression line should show "5 +"
    expect(screen.getByText('5 +')).toBeInTheDocument();
    // Main display resets to 0 for next input
    expect(display()).toHaveTextContent('0');

    press('3');
    expect(display()).toHaveTextContent('3');
    // Expression still visible
    expect(screen.getByText('5 +')).toBeInTheDocument();
  });

  it('builds multi-term expression visually without calling API', () => {
    render(<Calculator />);
    press('5');
    press('+');
    press('3');
    press('×');
    // Expression should show "5 + 3 ×"
    expect(screen.getByText('5 + 3 ×')).toBeInTheDocument();
    expect(display()).toHaveTextContent('0');

    press('2');
    expect(display()).toHaveTextContent('2');
    // No API calls yet — expression just builds up
    expect(api.evaluate).not.toHaveBeenCalled();
    expect(api.calculate).not.toHaveBeenCalled();
  });

  it('evaluates simple operation on equals: 5 + 3 = 8', async () => {
    vi.mocked(api.evaluate).mockResolvedValueOnce(8);

    render(<Calculator />);
    press('5');
    press('+');
    press('3');
    press('=');

    await waitFor(() => {
      expect(display()).toHaveTextContent('8');
    });

    expect(api.evaluate).toHaveBeenCalledTimes(1);
    expect(api.evaluate).toHaveBeenCalledWith({
      operands: [5, 3],
      operations: ['add'],
    });
  });

  it('evaluates 3 terms in a single request: 5 + 3 + 2 = 10', async () => {
    vi.mocked(api.evaluate).mockResolvedValueOnce(10);

    render(<Calculator />);
    press('5');
    press('+');
    press('3');
    press('+');
    press('2');

    // No API calls yet
    expect(api.evaluate).not.toHaveBeenCalled();
    // Expression visible: "5 + 3 +"
    expect(screen.getByText('5 + 3 +')).toBeInTheDocument();

    press('=');

    await waitFor(() => {
      expect(display()).toHaveTextContent('10');
    });

    expect(api.evaluate).toHaveBeenCalledTimes(1);
    expect(api.evaluate).toHaveBeenCalledWith({
      operands: [5, 3, 2],
      operations: ['add', 'add'],
    });
  });

  it('evaluates 5 terms in a single request: 1 + 2 + 3 + 4 + 5 = 15', async () => {
    vi.mocked(api.evaluate).mockResolvedValueOnce(15);

    render(<Calculator />);
    press('1'); press('+');
    press('2'); press('+');
    press('3'); press('+');
    press('4'); press('+');
    press('5');

    expect(api.evaluate).not.toHaveBeenCalled();

    press('=');

    await waitFor(() => {
      expect(display()).toHaveTextContent('15');
    });

    expect(api.evaluate).toHaveBeenCalledTimes(1);
    expect(api.evaluate).toHaveBeenCalledWith({
      operands: [1, 2, 3, 4, 5],
      operations: ['add', 'add', 'add', 'add'],
    });
  });

  it('evaluates mixed operators: 10 × 2 − 5 + 3 ÷ 2 = 9', async () => {
    vi.mocked(api.evaluate).mockResolvedValueOnce(9);

    render(<Calculator />);
    press('1'); press('0'); press('×');
    press('2'); press('−');
    press('5'); press('+');
    press('3'); press('÷');
    press('2');

    expect(api.evaluate).not.toHaveBeenCalled();

    press('=');

    await waitFor(() => {
      expect(display()).toHaveTextContent('9');
    });

    expect(api.evaluate).toHaveBeenCalledTimes(1);
    expect(api.evaluate).toHaveBeenCalledWith({
      operands: [10, 2, 5, 3, 2],
      operations: ['multiply', 'subtract', 'add', 'divide'],
    });
  });

  it('shows error when evaluation fails', async () => {
    vi.mocked(api.evaluate).mockRejectedValueOnce(new Error('division by zero'));

    render(<Calculator />);
    press('8'); press('+');
    press('4'); press('÷');
    press('0');
    press('=');

    await waitFor(() => {
      expect(screen.getByText('division by zero')).toBeInTheDocument();
    });

    expect(api.evaluate).toHaveBeenCalledTimes(1);
  });

  it('shows expression with = after result', async () => {
    vi.mocked(api.evaluate).mockResolvedValueOnce(8);

    render(<Calculator />);
    press('5'); press('+'); press('3');
    press('=');

    await waitFor(() => {
      expect(display()).toHaveTextContent('8');
    });

    // Expression line shows "5 + 3 ="
    expect(screen.getByText('5 + 3 =')).toBeInTheDocument();
  });

  it('starts fresh expression after result when digit pressed', async () => {
    vi.mocked(api.evaluate).mockResolvedValueOnce(8);

    render(<Calculator />);
    press('5'); press('+'); press('3');
    press('=');

    await waitFor(() => {
      expect(display()).toHaveTextContent('8');
    });

    // Press a new digit — should clear expression and start fresh
    press('7');
    expect(display()).toHaveTextContent('7');
    expect(screen.queryByText('5 + 3 =')).not.toBeInTheDocument();
  });

  it('chains from result when operator pressed after =', async () => {
    vi.mocked(api.evaluate)
      .mockResolvedValueOnce(8)   // 5 + 3
      .mockResolvedValueOnce(16); // 8 × 2

    render(<Calculator />);
    press('5'); press('+'); press('3');
    press('=');

    await waitFor(() => {
      expect(display()).toHaveTextContent('8');
    });

    // Press operator — should use result as first operand
    press('×');
    expect(screen.getByText('8 ×')).toBeInTheDocument();

    press('2');
    press('=');

    await waitFor(() => {
      expect(display()).toHaveTextContent('16');
    });

    expect(api.evaluate).toHaveBeenNthCalledWith(2, {
      operands: [8, 2],
      operations: ['multiply'],
    });
  });

  it('calls sqrt API for unary operation', async () => {
    vi.mocked(api.calculate).mockResolvedValueOnce(4);

    render(<Calculator />);
    press('1');
    press('6');
    press('√');

    await waitFor(() => {
      expect(display()).toHaveTextContent('4');
    });

    expect(api.calculate).toHaveBeenCalledWith({
      operation: 'sqrt',
      operand_a: 16,
    });
  });
});
