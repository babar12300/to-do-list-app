import { describe, it, expect, beforeEach } from 'vitest';
import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SettingsDialog } from './SettingsDialog';
import { AppProvider, useApp } from '@/context/AppContext';
import { mockLocalStorage } from '@/test/helpers';

describe('SettingsDialog', () => {
  beforeEach(() => {
    mockLocalStorage();
  });

  it('renders dialog when open', () => {
    render(
      <AppProvider>
        <SettingsDialog open={true} onOpenChange={() => {}} />
      </AppProvider>
    );
    expect(screen.getByText('Settings')).toBeInTheDocument();
    expect(screen.getByText('Language')).toBeInTheDocument();
  });

  it('does not render content when closed', () => {
    render(
      <AppProvider>
        <SettingsDialog open={false} onOpenChange={() => {}} />
      </AppProvider>
    );
    expect(screen.queryByText('Settings')).not.toBeInTheDocument();
  });

  it('calls onOpenChange when close is triggered', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(
      <AppProvider>
        <SettingsDialog open={true} onOpenChange={onOpenChange} />
      </AppProvider>
    );
    const closeButton = screen.getByRole('button', { name: 'Close' });
    await user.click(closeButton);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('opens Google import from Settings and adds the selected pasted tasks', async () => {
    const user = userEvent.setup();

    function SettingsHarness() {
      const [open, setOpen] = useState(true);
      return <SettingsDialog open={open} onOpenChange={setOpen} />;
    }

    function TaskState() {
      const { state } = useApp();
      return <output data-testid="task-state">{JSON.stringify(state.tasks)}</output>;
    }

    render(
      <AppProvider>
        <SettingsHarness />
        <TaskState />
      </AppProvider>
    );

    await user.click(screen.getByRole('button', { name: 'Import from Google' }));
    expect(await screen.findByText('Bring in Google Tasks or Google Keep items from an export or pasted text.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Paste text' }));
    const pasteField = screen.getByRole('textbox', { name: 'Paste text' });
    fireEvent.change(pasteField, { target: { value: 'Plan review\n- [x] Send recap' } });
    expect(pasteField).toHaveValue('Plan review\n- [x] Send recap');
    await user.click(screen.getByRole('button', { name: 'Preview tasks' }));
    expect(screen.getByText('Plan review')).toBeInTheDocument();
    expect(screen.getByRole('combobox')).toHaveTextContent('Inbox');
    await user.click(screen.getByRole('button', { name: 'Import 2 tasks' }));

    const tasks = JSON.parse(screen.getByTestId('task-state').textContent ?? '[]');
    expect(tasks).toEqual(expect.arrayContaining([
      expect.objectContaining({ title: 'Plan review', completed: false }),
      expect.objectContaining({ title: 'Send recap', completed: true }),
    ]));
  });
});
