import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { ChecklistTab } from '../../pages/checklist/ChecklistTab';

const mockGetChecklist = vi.fn();
const mockToggle       = vi.fn();
const mockAdd          = vi.fn();
const mockDelete       = vi.fn();

vi.mock('../../contexts/AppContext', () => ({
  useApp: () => ({
    getChecklist:        mockGetChecklist,
    toggleChecklist:     mockToggle,
    addChecklistItem:    mockAdd,
    deleteChecklistItem: mockDelete,
  }),
}));

const items = [
  { _id:'c1', task:'Book venue',       status:'done'    as const, completed:true  },
  { _id:'c2', task:'Send invitations', status:'pending' as const, completed:false },
  { _id:'c3', task:'Order cake',       status:'pending' as const, completed:false },
];

describe('ChecklistTab', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetChecklist.mockResolvedValue(items);
    mockToggle.mockResolvedValue(undefined);
    mockAdd.mockResolvedValue({ _id:'c4', task:'New Task', status:'pending', completed:false });
    mockDelete.mockResolvedValue(undefined);
  });

  const Wrap = () => <MemoryRouter><ChecklistTab eventId="e1"/></MemoryRouter>;

  it('renders all tasks after loading', async () => {
    await act(async () => { render(<Wrap/>); });
    await waitFor(() => {
      expect(screen.getByText('Book venue')).toBeInTheDocument();
      expect(screen.getByText('Send invitations')).toBeInTheDocument();
      expect(screen.getByText('Order cake')).toBeInTheDocument();
    });
  });

  it('shows 33% progress', async () => {
    await act(async () => { render(<Wrap/>); });
    await waitFor(() => expect(screen.getByText('33%')).toBeInTheDocument());
  });

  it('shows "1 of 3 completed" text', async () => {
    await act(async () => { render(<Wrap/>); });
    await waitFor(() => expect(screen.getByText(/1 of 3 completed/i)).toBeInTheDocument());
  });

  it('shows Add Task button', async () => {
    await act(async () => { render(<Wrap/>); });
    await waitFor(() => expect(screen.getByText(/add task/i)).toBeInTheDocument());
  });

  it('shows add form on button click', async () => {
    await act(async () => { render(<Wrap/>); });
    await waitFor(() => screen.getByText('Book venue'));
    await userEvent.click(screen.getByText(/add task/i));
    await waitFor(() => expect(screen.getByPlaceholderText(/enter task description/i)).toBeInTheDocument());
  });

  it('calls addChecklistItem with correct task', async () => {
    await act(async () => { render(<Wrap/>); });
    await waitFor(() => screen.getByText('Book venue'));
    await userEvent.click(screen.getByText(/add task/i));
    const input = await screen.findByPlaceholderText(/enter task description/i);
    await userEvent.type(input, 'New Task');
    await userEvent.click(screen.getByRole('button', { name: /^add$/i }));
    await waitFor(() => expect(mockAdd).toHaveBeenCalledWith('e1', 'New Task'));
  });
});
