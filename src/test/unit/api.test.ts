import { describe, it, expect, vi, beforeEach } from 'vitest';

describe('API Service — fetch wrapper', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.resetAllMocks();
  });

  it('includes Authorization header when token exists', async () => {
    localStorage.setItem('planit_token', 'test-jwt-token');
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ success: true, data: [] }),
    });
    vi.stubGlobal('fetch', mockFetch);

    const { api } = await import('../../services/api');
    await api.get('/events');

    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining('/events'),
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: 'Bearer test-jwt-token' }),
      })
    );
  });

  it('throws ApiError when response is not ok', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false,
      json: async () => ({ message: 'Unauthorized' }),
    }));

    const { api, ApiError } = await import('../../services/api');
    await expect(api.get('/events')).rejects.toBeInstanceOf(ApiError);
  });

  it('sends POST with JSON body', async () => {
    localStorage.setItem('planit_token', 'tok');
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ success: true }),
    });
    vi.stubGlobal('fetch', mockFetch);

    const { api } = await import('../../services/api');
    await api.post('/auth/login', { email: 'a@b.com', password: 'p' });

    expect(mockFetch).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({ 'Content-Type': 'application/json' }),
      })
    );
  });

  it('does not set Content-Type for FormData uploads', async () => {
    localStorage.setItem('planit_token', 'tok');
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ success: true, count: 3 }),
    });
    vi.stubGlobal('fetch', mockFetch);

    const { api } = await import('../../services/api');
    const fd = new FormData();
    await api.upload('/guests/import-csv', fd);

    const headers = mockFetch.mock.calls[0][1].headers;
    expect(headers['Content-Type']).toBeUndefined();
  });

  it('uses DELETE method correctly', async () => {
    localStorage.setItem('planit_token', 'tok');
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ success: true }),
    });
    vi.stubGlobal('fetch', mockFetch);

    const { api } = await import('../../services/api');
    await api.delete('/events/123');

    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining('/events/123'),
      expect.objectContaining({ method: 'DELETE' })
    );
  });
});
