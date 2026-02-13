import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Input from './Input';

describe('Input', () => {
  it('renders an input element with the correct type attribute', () => {
    render(<Input onChange={vi.fn()} type="email" />);
    expect(screen.getByRole('textbox')).toHaveAttribute('type', 'email');
  });

  it('renders with placeholder text', () => {
    render(<Input onChange={vi.fn()} placeholder="Enter your name" />);
    expect(
      screen.getByPlaceholderText('Enter your name'),
    ).toBeInTheDocument();
  });

  it('displays the provided value', () => {
    render(<Input onChange={vi.fn()} value="hello" />);
    expect(screen.getByRole('textbox')).toHaveValue('hello');
  });

  it('calls onChange when user types into the input', async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    render(<Input onChange={handleChange} />);

    await user.type(screen.getByRole('textbox'), 'abc');
    expect(handleChange).toHaveBeenCalledTimes(3);
    expect(handleChange.mock.calls[2][0].target.value).toBe('abc');
  });

  it('applies valid styling when isValid={true}', () => {
    render(<Input onChange={vi.fn()} isValid={true} />);
    const input = screen.getByRole('textbox');
    expect(input).toHaveAttribute('aria-invalid', 'false');
    expect(input.className).toMatch(/valid/);
  });

  it('applies invalid styling when isValid={false}', () => {
    render(<Input onChange={vi.fn()} isValid={false} />);
    const input = screen.getByRole('textbox');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input.className).toMatch(/invalid/);
  });

  it('does not apply validation styling when isValid is undefined', () => {
    render(<Input onChange={vi.fn()} />);
    const input = screen.getByRole('textbox');
    expect(input).not.toHaveAttribute('aria-invalid');
    expect(input.className).not.toMatch(/valid/);
    expect(input.className).not.toMatch(/invalid/);
  });

  it('renders a validation message when isValid={false} and validationMessage is provided', () => {
    render(
      <Input
        onChange={vi.fn()}
        isValid={false}
        validationMessage="This field is required"
      />,
    );
    expect(screen.getByText('This field is required')).toBeInTheDocument();
    const input = screen.getByRole('textbox');
    const messageId = input.getAttribute('aria-describedby');
    expect(messageId).toBeTruthy();
    expect(
      document.getElementById(messageId!),
    ).toHaveTextContent('This field is required');
  });

  it('does not render validation message when isValid is true or undefined', () => {
    const { rerender } = render(
      <Input
        onChange={vi.fn()}
        isValid={true}
        validationMessage="This field is required"
      />,
    );
    expect(
      screen.queryByText('This field is required'),
    ).not.toBeInTheDocument();

    rerender(<Input onChange={vi.fn()} validationMessage="Required" />);
    expect(screen.queryByText('Required')).not.toBeInTheDocument();
  });

  it('renders an associated label when label prop is provided', () => {
    render(<Input onChange={vi.fn()} label="Email address" />);
    const input = screen.getByLabelText('Email address');
    expect(input).toBeInTheDocument();
    expect(input.tagName).toBe('INPUT');
  });

  it('forwards ref to the underlying input element', () => {
    const ref = createRef<HTMLInputElement>();
    render(<Input ref={ref} onChange={vi.fn()} />);
    expect(ref.current).toBeInstanceOf(HTMLInputElement);
  });

  it('spreads additional HTML input attributes', () => {
    render(
      <Input
        onChange={vi.fn()}
        data-testid="custom-input"
        autoComplete="off"
        maxLength={50}
      />,
    );
    const input = screen.getByRole('textbox');
    expect(input).toHaveAttribute('data-testid', 'custom-input');
    expect(input).toHaveAttribute('autocomplete', 'off');
    expect(input).toHaveAttribute('maxlength', '50');
  });
});
