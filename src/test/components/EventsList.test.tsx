import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { EventsList } from '../../pages/events/EventsList';

const mockFetch  = vi.fn();
const mockDelete = vi.fn();

vi.mock('../../contexts/AppContext', () => ({
  useApp: () => ({
    events: [
      { _id:'e1', title:'Grand Wedding',  type:'wedding',  date:'2026-08-15', location:'Hotel Grand', budget:15000, guestCount:120, status:'upcoming' },
      { _id:'e2', title:'Team Meeting',   type:'meeting',  date:'2026-06-01', location:'Office',      budget:500,   guestCount:20,  status:'upcoming' },
      { _id:'e3', title:'Birthday Bash',  type:'birthday', date:'2026-07-04', location:'Rooftop',     budget:2000,  guestCount:40,  status:'upcoming' },
    ],
    eventsLoading: false,
    fetchEvents: mockFetch,
    deleteEvent: mockDelete,
  }),
}));

describe('EventsList', () => {
  beforeEach(() => { vi.clearAllMocks(); mockFetch.mockResolvedValue(undefined); });

  const Wrap = () => <MemoryRouter><EventsList/></MemoryRouter>;

  it('renders all events', async () => {
    await act(async () => { render(<Wrap/>); });
    await waitFor(() => {
      expect(screen.getByText('Grand Wedding')).toBeInTheDocument();
      expect(screen.getByText('Team Meeting')).toBeInTheDocument();
      expect(screen.getByText('Birthday Bash')).toBeInTheDocument();
    });
  });

  it('shows event count in header', async () => {
    await act(async () => { render(<Wrap/>); });
    await waitFor(() => expect(screen.getByText(/3 total events/i)).toBeInTheDocument());
  });

  it('filters by search text', async () => {
    await act(async () => { render(<Wrap/>); });
    await waitFor(() => screen.getByText('Grand Wedding'));

    await userEvent.type(screen.getByPlaceholderText(/search events/i), 'wedding');
    await waitFor(() => {
      expect(screen.getByText('Grand Wedding')).toBeInTheDocument();
      expect(screen.queryByText('Team Meeting')).not.toBeInTheDocument();
    });
  });

  it('shows no-results when search has no match', async () => {
    await act(async () => { render(<Wrap/>); });
    await waitFor(() => screen.getByText('Grand Wedding'));

    await userEvent.type(screen.getByPlaceholderText(/search events/i), 'zzznomatch');
    await waitFor(() => expect(screen.getByText(/no events found/i)).toBeInTheDocument());
  });

  it('renders "New Event" button', async () => {
    await act(async () => { render(<Wrap/>); });
    await waitFor(() => expect(screen.getAllByText(/new event/i).length).toBeGreaterThan(0));
  });

  it('displays budget values', async () => {
    await act(async () => { render(<Wrap/>); });
    await waitFor(() => expect(screen.getByText('$15,000')).toBeInTheDocument());
  });
});
