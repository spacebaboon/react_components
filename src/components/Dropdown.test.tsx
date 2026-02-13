import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Dropdown from './Dropdown';

const options = ['Apple', 'Banana', 'Cherry', 'Date', 'Elderberry'];

describe('Dropdown', () => {
  it('renders with the selected option displayed in the trigger', () => {
    render(
      <Dropdown options={options} selectedOption="Banana" onSelect={vi.fn()} />,
    );
    expect(
      screen.getByRole('button', { name: /Banana/ }),
    ).toBeInTheDocument();
  });

  it('renders with placeholder text when no option is selected', () => {
    render(
      <Dropdown
        options={options}
        selectedOption=""
        onSelect={vi.fn()}
        placeholder="Pick a fruit"
      />,
    );
    expect(
      screen.getByRole('button', { name: /Pick a fruit/ }),
    ).toBeInTheDocument();
  });

  it('does NOT display the options list when closed', () => {
    render(
      <Dropdown options={options} selectedOption="Apple" onSelect={vi.fn()} />,
    );
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('displays the options list when the trigger is clicked', async () => {
    const user = userEvent.setup();
    render(
      <Dropdown options={options} selectedOption="Apple" onSelect={vi.fn()} />,
    );

    await user.click(screen.getByRole('button'));
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    expect(screen.getAllByRole('option')).toHaveLength(options.length);
  });

  it('calls onSelect with the correct value when an option is clicked', async () => {
    const user = userEvent.setup();
    const handleSelect = vi.fn();
    render(
      <Dropdown
        options={options}
        selectedOption="Apple"
        onSelect={handleSelect}
      />,
    );

    await user.click(screen.getByRole('button'));
    await user.click(screen.getByRole('option', { name: 'Cherry' }));
    expect(handleSelect).toHaveBeenCalledWith('Cherry');
  });

  it('closes the options list after an option is selected', async () => {
    const user = userEvent.setup();
    render(
      <Dropdown options={options} selectedOption="Apple" onSelect={vi.fn()} />,
    );

    await user.click(screen.getByRole('button'));
    expect(screen.getByRole('listbox')).toBeInTheDocument();

    await user.click(screen.getByRole('option', { name: 'Banana' }));
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('visually highlights the currently selected option (aria-selected)', async () => {
    const user = userEvent.setup();
    render(
      <Dropdown options={options} selectedOption="Cherry" onSelect={vi.fn()} />,
    );

    await user.click(screen.getByRole('button'));
    const selected = screen.getByRole('option', { name: 'Cherry' });
    expect(selected).toHaveAttribute('aria-selected', 'true');

    const notSelected = screen.getByRole('option', { name: 'Apple' });
    expect(notSelected).toHaveAttribute('aria-selected', 'false');
  });

  it('closes when clicking outside the dropdown', async () => {
    const user = userEvent.setup();
    render(
      <div>
        <span>outside</span>
        <Dropdown
          options={options}
          selectedOption="Apple"
          onSelect={vi.fn()}
        />
      </div>,
    );

    await user.click(screen.getByRole('button'));
    expect(screen.getByRole('listbox')).toBeInTheDocument();

    await user.click(screen.getByText('outside'));
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('has correct ARIA attributes: role="listbox" on options, aria-expanded on trigger', async () => {
    const user = userEvent.setup();
    render(
      <Dropdown options={options} selectedOption="Apple" onSelect={vi.fn()} />,
    );

    const trigger = screen.getByRole('button');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(trigger).toHaveAttribute('aria-haspopup', 'listbox');

    await user.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('listbox')).toBeInTheDocument();
  });

  it('keyboard: opens on Enter/Space', async () => {
    const user = userEvent.setup();
    render(
      <Dropdown options={options} selectedOption="Apple" onSelect={vi.fn()} />,
    );

    screen.getByRole('button').focus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('listbox')).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();

    await user.keyboard(' ');
    expect(screen.getByRole('listbox')).toBeInTheDocument();
  });

  it('keyboard: navigates options with ArrowDown/ArrowUp', async () => {
    const user = userEvent.setup();
    render(
      <Dropdown options={options} selectedOption="Apple" onSelect={vi.fn()} />,
    );

    await user.click(screen.getByRole('button'));
    const listbox = screen.getByRole('listbox');

    await user.keyboard('{ArrowDown}');
    const firstOption = within(listbox).getAllByRole('option')[0];
    expect(firstOption).toHaveAttribute('data-focused', 'true');

    await user.keyboard('{ArrowDown}');
    const secondOption = within(listbox).getAllByRole('option')[1];
    expect(secondOption).toHaveAttribute('data-focused', 'true');
    expect(firstOption).not.toHaveAttribute('data-focused', 'true');

    await user.keyboard('{ArrowUp}');
    expect(firstOption).toHaveAttribute('data-focused', 'true');
  });

  it('keyboard: selects focused option on Enter', async () => {
    const user = userEvent.setup();
    const handleSelect = vi.fn();
    render(
      <Dropdown
        options={options}
        selectedOption="Apple"
        onSelect={handleSelect}
      />,
    );

    await user.click(screen.getByRole('button'));
    await user.keyboard('{ArrowDown}');
    await user.keyboard('{ArrowDown}');
    await user.keyboard('{Enter}');

    expect(handleSelect).toHaveBeenCalledWith('Banana');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('keyboard: closes on Escape', async () => {
    const user = userEvent.setup();
    render(
      <Dropdown options={options} selectedOption="Apple" onSelect={vi.fn()} />,
    );

    await user.click(screen.getByRole('button'));
    expect(screen.getByRole('listbox')).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });
});
