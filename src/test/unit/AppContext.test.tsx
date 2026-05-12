import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, waitFor, act } from '@testing-library/react';
import { AppProvider, useApp } from '../../contexts/AppContext';

// Mock the api module
vi.mock('../../services/api', () => ({
  api: {
    get:    vi.fn(),
    post:   vi.fn(),
    put:    vi.fn(),
    delete: vi.fn(),
    upload: vi.fn(),
  },
  ApiError: class ApiError extends Error {
    constructor(msg: string, public status: number) { super(msg); }
  },
}));

function TestConsumer({ onCtx }: { onCtx: (c: any) => void }) {
  const ctx = useApp();
  onCtx(ctx);
  return null;
}

describe('AppContext', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.resetAllMocks();
  });

  it('starts as unauthenticated', async () => {
    let ctx: any = null;
    await act(async () => {
      render(<AppProvider><TestConsumer onCtx={c => { ctx = c; }}/></AppProvider>);
    });
    await waitFor(() => expect(ctx).not.toBeNull());
    expect(ctx.isAuthenticated).toBe(false);
    expect(ctx.user).toBeNull();
  });

  it('restores session from localStorage', async () => {
    localStorage.setItem('planit_token', 'tok123');
    localStorage.setItem('planit_user', JSON.stringify({ _id: '1', name: 'Alice', email: 'a@b.com' }));

    let ctx: any = null;
    await act(async () => {
      render(<AppProvider><TestConsumer onCtx={c => { ctx = c; }}/></AppProvider>);
    });
    await waitFor(() => expect(ctx?.isAuthenticated).toBe(true));
    expect(ctx.user?.name).toBe('Alice');
  });

  it('login() sets user + token', async () => {
    const { api } = await import('../../services/api');
    (api.post as any).mockResolvedValue({
      token: 'new-jwt',
      user: { _id: '2', name: 'Bob', email: 'bob@b.com' },
    });

    let ctx: any = null;
    await act(async () => {
      render(<AppProvider><TestConsumer onCtx={c => { ctx = c; }}/></AppProvider>);
    });
    await waitFor(() => expect(ctx).not.toBeNull());

    await act(async () => { await ctx.login('bob@b.com', 'pw'); });

    expect(localStorage.getItem('planit_token')).toBe('new-jwt');
    expect(ctx.isAuthenticated).toBe(true);
    expect(ctx.user?.name).toBe('Bob');
  });

  it('logout() clears state and localStorage', async () => {
    localStorage.setItem('planit_token', 'tok');
    localStorage.setItem('planit_user', JSON.stringify({ _id:'1', name:'Alice', email:'a@b.com' }));

    let ctx: any = null;
    await act(async () => {
      render(<AppProvider><TestConsumer onCtx={c => { ctx = c; }}/></AppProvider>);
    });
    await waitFor(() => expect(ctx?.isAuthenticated).toBe(true));

    act(() => ctx.logout());

    expect(ctx.isAuthenticated).toBe(false);
    expect(ctx.user).toBeNull();
    expect(localStorage.getItem('planit_token')).toBeNull();
  });

  it('fetchEvents() populates events state', async () => {
    const { api } = await import('../../services/api');
    (api.get as any).mockResolvedValue({
      data: [{ _id:'e1', title:'Test', type:'party', date:'2026-07-01', location:'NYC', budget:2000, guestCount:50, status:'upcoming' }],
    });

    let ctx: any = null;
    await act(async () => {
      render(<AppProvider><TestConsumer onCtx={c => { ctx = c; }}/></AppProvider>);
    });
    await waitFor(() => expect(ctx).not.toBeNull());

    await act(async () => { await ctx.fetchEvents(); });
    expect(ctx.events).toHaveLength(1);
    expect(ctx.events[0].title).toBe('Test');
  });

  it('deleteEvent() removes from state', async () => {
    const { api } = await import('../../services/api');
    (api.get as any).mockResolvedValue({
      data: [{ _id:'e1', title:'Del', type:'party', date:'2026-07-01', location:'NYC', budget:1000, guestCount:20, status:'upcoming' }],
    });
    (api.delete as any).mockResolvedValue({ success: true });

    let ctx: any = null;
    await act(async () => {
      render(<AppProvider><TestConsumer onCtx={c => { ctx = c; }}/></AppProvider>);
    });
    await act(async () => { await ctx.fetchEvents(); });
    expect(ctx.events).toHaveLength(1);

    await act(async () => { await ctx.deleteEvent('e1'); });
    expect(ctx.events).toHaveLength(0);
  });
});
