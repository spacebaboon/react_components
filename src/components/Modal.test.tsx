import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Modal from './Modal';

function renderModal(props: Partial<React.ComponentProps<typeof Modal>> = {}) {
  const defaultProps = {
    isOpen: true,
    onClose: vi.fn(),
    children: <p>Modal content</p>,
    'aria-label': 'Test modal',
  };
  const merged = { ...defaultProps, ...props };
  return { ...render(<Modal {...merged} />), onClose: merged.onClose };
}

describe('Modal', () => {
  it('does NOT render anything when isOpen={false}', () => {
    renderModal({ isOpen: false });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('renders children content when isOpen={true}', () => {
    renderModal();
    expect(screen.getByText('Modal content')).toBeInTheDocument();
  });

  it('renders into a portal (not inside the parent DOM node)', () => {
    const { container } = renderModal();
    expect(within(container).queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('calls onClose when the overlay/backdrop is clicked', async () => {
    const user = userEvent.setup();
    const { onClose } = renderModal();

    await user.click(screen.getByTestId('modal-overlay'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('does NOT call onClose when the modal content area is clicked', async () => {
    const user = userEvent.setup();
    const { onClose } = renderModal();

    await user.click(screen.getByText('Modal content'));
    expect(onClose).not.toHaveBeenCalled();
  });

  it('calls onClose when the close button is clicked', async () => {
    const user = userEvent.setup();
    const { onClose } = renderModal();

    await user.click(screen.getByRole('button', { name: /close/i }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('calls onClose when Escape key is pressed', async () => {
    const user = userEvent.setup();
    const { onClose } = renderModal();

    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('has correct ARIA attributes: role="dialog", aria-modal="true"', () => {
    renderModal();
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
  });

  it('accepts and applies aria-label or aria-labelledby', () => {
    const { unmount } = render(
      <Modal isOpen onClose={vi.fn()} aria-label="Confirm action">
        <p>Content</p>
      </Modal>,
    );
    expect(screen.getByRole('dialog')).toHaveAttribute(
      'aria-label',
      'Confirm action',
    );
    unmount();

    render(
      <Modal isOpen onClose={vi.fn()} aria-labelledby="heading-1">
        <h2 id="heading-1">Title</h2>
      </Modal>,
    );
    expect(screen.getByRole('dialog')).toHaveAttribute(
      'aria-labelledby',
      'heading-1',
    );
  });

  it('traps focus within the modal when open (Tab cycles through focusable elements)', async () => {
    const user = userEvent.setup();
    render(
      <Modal isOpen onClose={vi.fn()} aria-label="Focus trap test">
        <button>First</button>
        <button>Second</button>
      </Modal>,
    );

    const dialog = screen.getByRole('dialog');
    const closeBtn = within(dialog).getByRole('button', { name: /close/i });
    const firstBtn = screen.getByRole('button', { name: 'First' });
    const secondBtn = screen.getByRole('button', { name: 'Second' });

    // Focus should start inside the modal
    expect(dialog.contains(document.activeElement)).toBe(true);

    // Tab through: close -> First -> Second -> wraps to close
    closeBtn.focus();
    await user.tab();
    expect(document.activeElement).toBe(firstBtn);
    await user.tab();
    expect(document.activeElement).toBe(secondBtn);
    await user.tab();
    expect(document.activeElement).toBe(closeBtn);

    // Shift+Tab wraps backward
    await user.tab({ shift: true });
    expect(document.activeElement).toBe(secondBtn);
  });

  it('returns focus to the previously focused element when closed', async () => {
    const trigger = document.createElement('button');
    trigger.textContent = 'Open';
    document.body.appendChild(trigger);
    trigger.focus();
    expect(document.activeElement).toBe(trigger);

    const onClose = vi.fn();
    const { rerender } = render(
      <Modal isOpen onClose={onClose} aria-label="Return focus test">
        <p>Content</p>
      </Modal>,
    );

    rerender(
      <Modal isOpen={false} onClose={onClose} aria-label="Return focus test">
        <p>Content</p>
      </Modal>,
    );

    expect(document.activeElement).toBe(trigger);
    document.body.removeChild(trigger);
  });
});
