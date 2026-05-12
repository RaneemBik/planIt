import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { GuestsTab } from '../../pages/guests/GuestsTab';

const mockGetGuests   = vi.fn();
const mockAddGuest    = vi.fn();
const mockDeleteGuest = vi.fn();
const mockUpdateRsvp  = vi.fn();
const mockGetWA       = vi.fn();
const mockImportCSV   = vi.fn();

vi.mock('../../contexts/AppContext', () => ({
  useApp: () => ({
    getGuestsByEvent: mockGetGuests,
    addGuest:         mockAddGuest,
    deleteGuest:      mockDeleteGuest,
    updateGuestRsvp:  mockUpdateRsvp,
    getWhatsAppLink:  mockGetWA,
    importGuestsCSV:  mockImportCSV,
  }),
}));

const guestList = [
  { _id:'g1', name:'Alice Johnson', phone:'+1234', email:'alice@test.com', status:'accepted'  as const, rsvp:'accepted'  as const },
  { _id:'g2', name:'Bob Smith',     phone:'+5678', email:'bob@test.com',   status:'pending'   as const, rsvp:'pending'   as const },
  { _id:'g3', name:'Carol White',   phone:'',      email:'carol@test.com', status:'rejected'  as const, rsvp:'rejected'  as const },
];

describe('GuestsTab', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetGuests.mockResolvedValue(guestList);
    mockAddGuest.mockResolvedValue({ _id:'g4', name:'New Guest', phone:'', email:'', status:'pending', rsvp:'pending' });
    mockDeleteGuest.mockResolvedValue(undefined);
    mockUpdateRsvp.mockResolvedValue(undefined);
  });

  const Wrap = () => <MemoryRouter><GuestsTab eventId="e1"/></MemoryRouter>;

  it('renders all guests', async () => {
    await act(async () => { render(<Wrap/>); });
    await waitFor(() => {
      expect(screen.getByText('Alice Johnson')).toBeInTheDocument();
      expect(screen.getByText('Bob Smith')).toBeInTheDocument();
      expect(screen.getByText('Carol White')).toBeInTheDocument();
    });
  });

  it('shows correct total count', async () => {
    await act(async () => { render(<Wrap/>); });
    await waitFor(() => screen.getByText('Alice Johnson'));
    // Stats cards show counts as text
    const threes = screen.getAllByText('3');
    expect(threes.length).toBeGreaterThan(0);
  });

  it('shows Add Guest button', async () => {
    await act(async () => { render(<Wrap/>); });
    await waitFor(() => expect(screen.getAllByText(/add guest/i).length).toBeGreaterThan(0));
  });

  it('shows Import CSV button', async () => {
    await act(async () => { render(<Wrap/>); });
    await waitFor(() => expect(screen.getByText(/import csv/i)).toBeInTheDocument());
  });

  it('opens add form when Add Guest is clicked', async () => {
    await act(async () => { render(<Wrap/>); });
    await waitFor(() => screen.getByText('Alice Johnson'));
    // click the button (not the stat card label)
    const btn = screen.getAllByText(/add guest/i).find(el => el.tagName === 'BUTTON' || el.closest('button'));
    await userEvent.click(btn!);
    await waitFor(() => expect(screen.getByPlaceholderText(/guest name/i)).toBeInTheDocument());
  });

  it('calls addGuest with name and eventId', async () => {
    await act(async () => { render(<Wrap/>); });
    await waitFor(() => screen.getByText('Alice Johnson'));
    const btn = screen.getAllByText(/add guest/i).find(el => el.tagName === 'BUTTON' || el.closest('button'));
    await userEvent.click(btn!);
    const nameInput = screen.getByPlaceholderText(/guest name/i);
    await userEvent.type(nameInput, 'Test Person');
    // find the inner add button
    const addBtns = screen.getAllByRole('button').filter(b => b.textContent?.toLowerCase().includes('add guest') && !b.textContent?.toLowerCase().includes('import'));
    await userEvent.click(addBtns[addBtns.length - 1]);
    await waitFor(() => expect(mockAddGuest).toHaveBeenCalledWith(expect.objectContaining({ name:'Test Person', eventId:'e1' })));
  });

  it('shows RSVP status selects', async () => {
    await act(async () => { render(<Wrap/>); });
    await waitFor(() => screen.getByText('Alice Johnson'));
    const selects = screen.getAllByRole('combobox');
    expect(selects.length).toBeGreaterThan(0);
  });
});
