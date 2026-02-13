import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Button from './Button';

describe('Button', () => {
  it('renders with the provided label text', () => {
    render(<Button label="Click me" />);
    expect(
      screen.getByRole('button', { name: 'Click me' }),
    ).toBeInTheDocument();
  });

  it('renders children when provided (children take priority over label)', () => {
    render(
      <Button label="Label text">
        <span>Child content</span>
      </Button>,
    );
    expect(screen.getByRole('button')).toHaveTextContent('Child content');
    expect(screen.getByRole('button')).not.toHaveTextContent('Label text');
  });

  it('calls onClick handler when clicked', async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();
    render(<Button label="Click me" onClick={handleClick} />);

    await user.click(screen.getByRole('button'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('does NOT call onClick when disabled', async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();
    render(<Button label="Click me" onClick={handleClick} disabled />);

    await user.click(screen.getByRole('button'));
    expect(handleClick).not.toHaveBeenCalled();
  });

  it('applies the "primary" variant class by default', () => {
    render(<Button label="Primary" />);
    const button = screen.getByRole('button');
    expect(button.className).toMatch(/primary/);
  });

  it('applies the "secondary" variant class when variant="secondary"', () => {
    render(<Button label="Secondary" variant="secondary" />);
    const button = screen.getByRole('button');
    expect(button.className).toMatch(/secondary/);
    expect(button.className).not.toMatch(/primary/);
  });

  it('applies the "danger" variant class when variant="danger"', () => {
    render(<Button label="Danger" variant="danger" />);
    const button = screen.getByRole('button');
    expect(button.className).toMatch(/danger/);
    expect(button.className).not.toMatch(/primary/);
  });

  it('applies the correct size class: "sm", "md" (default), "lg"', () => {
    const { unmount: unmountSm } = render(<Button label="Small" size="sm" />);
    expect(screen.getByRole('button').className).toMatch(/sm/);
    unmountSm();

    const { unmount: unmountDefault } = render(<Button label="Medium" />);
    expect(screen.getByRole('button').className).toMatch(/md/);
    unmountDefault();

    render(<Button label="Large" size="lg" />);
    expect(screen.getByRole('button').className).toMatch(/lg/);
  });

  it('applies disabled attribute and aria-disabled when disabled prop is true', () => {
    render(<Button label="Disabled" disabled />);
    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-disabled', 'true');
  });

  it('merges custom style object onto the button element', () => {
    render(
      <Button
        label="Styled"
        style={{ backgroundColor: 'red', margin: '10px' }}
      />,
    );
    const button = screen.getByRole('button');
    expect(button).toHaveStyle({ backgroundColor: 'red', margin: '10px' });
  });

  it('forwards ref to the underlying button element', () => {
    const ref = createRef<HTMLButtonElement>();
    render(<Button ref={ref} label="Ref test" />);
    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
    expect(ref.current?.textContent).toBe('Ref test');
  });

  it('spreads additional HTML button attributes (e.g. type="submit", aria-label)', () => {
    render(<Button label="Submit" type="submit" aria-label="Submit form" />);
    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('type', 'submit');
    expect(button).toHaveAttribute('aria-label', 'Submit form');
  });
});
