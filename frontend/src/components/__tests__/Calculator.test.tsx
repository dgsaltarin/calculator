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

  it('builds multi-term expression visually', () => {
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
    expect(api.calculate).not.toHaveBeenCalled();
  });

  it('evaluates simple operation on equals: 5 + 3 = 8', async () => {
    vi.mocked(api.calculate).mockResolvedValueOnce(8);

    render(<Calculator />);
    press('5');
    press('+');
    press('3');
    press('=');

    await waitFor(() => {
      expect(display()).toHaveTextContent('8');
    });

    expect(api.calculate).toHaveBeenCalledTimes(1);
    expect(api.calculate).toHaveBeenCalledWith({
      operation: 'add',
      operand_a: 5,
      operand_b: 3,
    });
  });

  it('evaluates 3 terms left-to-right: 5 + 3 + 2 = 10', async () => {
    vi.mocked(api.calculate)
      .mockResolvedValueOnce(8)   // 5 + 3
      .mockResolvedValueOnce(10); // 8 + 2

    render(<Calculator />);
    press('5');
    press('+');
    press('3');
    press('+');
    press('2');

    // No API calls yet
    expect(api.calculate).not.toHaveBeenCalled();
    // Expression visible: "5 + 3 +"
    expect(screen.getByText('5 + 3 +')).toBeInTheDocument();

    press('=');

    await waitFor(() => {
      expect(display()).toHaveTextContent('10');
    });

    expect(api.calculate).toHaveBeenCalledTimes(2);
    expect(api.calculate).toHaveBeenNthCalledWith(1, { operation: 'add', operand_a: 5, operand_b: 3 });
    expect(api.calculate).toHaveBeenNthCalledWith(2, { operation: 'add', operand_a: 8, operand_b: 2 });
  });

  it('evaluates 5 terms: 1 + 2 + 3 + 4 + 5 = 15', async () => {
    vi.mocked(api.calculate)
      .mockResolvedValueOnce(3)    // 1 + 2
      .mockResolvedValueOnce(6)    // 3 + 3
      .mockResolvedValueOnce(10)   // 6 + 4
      .mockResolvedValueOnce(15);  // 10 + 5

    render(<Calculator />);
    press('1'); press('+');
    press('2'); press('+');
    press('3'); press('+');
    press('4'); press('+');
    press('5');

    expect(api.calculate).not.toHaveBeenCalled();

    press('=');

    await waitFor(() => {
      expect(display()).toHaveTextContent('15');
    });

    expect(api.calculate).toHaveBeenCalledTimes(4);
    expect(api.calculate).toHaveBeenNthCalledWith(1, { operation: 'add', operand_a: 1, operand_b: 2 });
    expect(api.calculate).toHaveBeenNthCalledWith(2, { operation: 'add', operand_a: 3, operand_b: 3 });
    expect(api.calculate).toHaveBeenNthCalledWith(3, { operation: 'add', operand_a: 6, operand_b: 4 });
    expect(api.calculate).toHaveBeenNthCalledWith(4, { operation: 'add', operand_a: 10, operand_b: 5 });
  });

  it('evaluates mixed operators: 10 × 2 − 5 + 3 ÷ 2 = 9', async () => {
    vi.mocked(api.calculate)
      .mockResolvedValueOnce(20)   // 10 × 2
      .mockResolvedValueOnce(15)   // 20 − 5
      .mockResolvedValueOnce(18)   // 15 + 3
      .mockResolvedValueOnce(9);   // 18 ÷ 2

    render(<Calculator />);
    press('1'); press('0'); press('×');
    press('2'); press('−');
    press('5'); press('+');
    press('3'); press('÷');
    press('2');

    expect(api.calculate).not.toHaveBeenCalled();

    press('=');

    await waitFor(() => {
      expect(display()).toHaveTextContent('9');
    });

    expect(api.calculate).toHaveBeenCalledTimes(4);
    expect(api.calculate).toHaveBeenNthCalledWith(1, { operation: 'multiply', operand_a: 10, operand_b: 2 });
    expect(api.calculate).toHaveBeenNthCalledWith(2, { operation: 'subtract', operand_a: 20, operand_b: 5 });
    expect(api.calculate).toHaveBeenNthCalledWith(3, { operation: 'add', operand_a: 15, operand_b: 3 });
    expect(api.calculate).toHaveBeenNthCalledWith(4, { operation: 'divide', operand_a: 18, operand_b: 2 });
  });

  it('shows error when evaluation fails mid-chain', async () => {
    vi.mocked(api.calculate)
      .mockResolvedValueOnce(12)   // 8 + 4
      .mockRejectedValueOnce(new Error('division by zero')); // 12 ÷ 0

    render(<Calculator />);
    press('8'); press('+');
    press('4'); press('÷');
    press('0');
    press('=');

    await waitFor(() => {
      expect(screen.getByText('division by zero')).toBeInTheDocument();
    });

    expect(api.calculate).toHaveBeenCalledTimes(2);
  });

  it('shows expression with = after result', async () => {
    vi.mocked(api.calculate).mockResolvedValueOnce(8);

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
    vi.mocked(api.calculate).mockResolvedValueOnce(8);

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
    vi.mocked(api.calculate)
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

    expect(api.calculate).toHaveBeenNthCalledWith(2, {
      operation: 'multiply', operand_a: 8, operand_b: 2,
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
