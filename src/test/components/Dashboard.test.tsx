import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Dashboard } from '../../pages/dashboard/Dashboard';

const mockFetch  = vi.fn();
const mockAnalyze = vi.fn();

vi.mock('../../contexts/AppContext', () => ({
  useApp: () => ({
    user: { _id:'u1', name:'Alex Planner', email:'alex@test.com' },
    events: [
      { _id:'e1', title:'Summer Wedding', type:'wedding', date:'2026-08-15', location:'Grand Hotel', budget:15000, guestCount:120, status:'upcoming' },
      { _id:'e2', title:'Birthday Party', type:'birthday', date:'2026-06-10', location:'Rooftop',    budget:2500,  guestCount:40,  status:'upcoming' },
    ],
    eventsLoading: false,
    fetchEvents:  mockFetch,
    analyzeEvent: mockAnalyze,
  }),
}));

describe('Dashboard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFetch.mockResolvedValue(undefined);
    mockAnalyze.mockResolvedValue({ score:80, warnings:[], suggestions:['Book early'], source:'gemini-1.5-flash' });
  });

  const Wrap = () => <MemoryRouter><Dashboard/></MemoryRouter>;

  it('renders greeting with user first name', async () => {
    await act(async () => { render(<Wrap/>); });
    await waitFor(() => expect(screen.getByText(/alex/i)).toBeInTheDocument());
  });

  it('shows Total Events stat card', async () => {
    await act(async () => { render(<Wrap/>); });
    await waitFor(() => expect(screen.getByText('Total Events')).toBeInTheDocument());
  });

  it('shows Upcoming stat card', async () => {
    await act(async () => { render(<Wrap/>); });
    await waitFor(() => expect(screen.getByText('Upcoming')).toBeInTheDocument());
  });

  it('lists upcoming events', async () => {
    await act(async () => { render(<Wrap/>); });
    await waitFor(() => {
      expect(screen.getByText('Summer Wedding')).toBeInTheDocument();
      expect(screen.getByText('Birthday Party')).toBeInTheDocument();
    });
  });

  it('calls fetchEvents on mount', async () => {
    await act(async () => { render(<Wrap/>); });
    await waitFor(() => expect(mockFetch).toHaveBeenCalled());
  });

  it('renders AI Insights panel label', async () => {
    await act(async () => { render(<Wrap/>); });
    await waitFor(() => expect(screen.getByText(/ai insights/i)).toBeInTheDocument());
  });

  it('renders New Event button', async () => {
    await act(async () => { render(<Wrap/>); });
    await waitFor(() => expect(screen.getAllByText(/new event/i).length).toBeGreaterThan(0));
  });
});
