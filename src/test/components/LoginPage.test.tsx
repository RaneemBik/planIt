import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { LoginPage } from '../../pages/auth/LoginPage';

const mockLogin = vi.fn();
vi.mock('../../contexts/AppContext', () => ({
  useApp: () => ({ login: mockLogin }),
}));

describe('LoginPage', () => {
  beforeEach(() => { vi.clearAllMocks(); });

  const Wrap = () => <MemoryRouter><LoginPage/></MemoryRouter>;

  it('renders email field', () => {
    render(<Wrap/>);
    expect(screen.getByPlaceholderText(/enter your email/i)).toBeInTheDocument();
  });

  it('renders password field', () => {
    render(<Wrap/>);
    expect(screen.getByPlaceholderText(/enter your password/i)).toBeInTheDocument();
  });

  it('renders submit button', () => {
    render(<Wrap/>);
    expect(screen.getAllByRole('button').length).toBeGreaterThan(0);
  });

  it('has link to register page', () => {
    render(<Wrap/>);
    expect(screen.getByText(/create one free/i)).toBeInTheDocument();
  });

  it('has Google SSO button', () => {
    render(<Wrap/>);
    expect(screen.getByText(/sign in with google/i)).toBeInTheDocument();
  });

  it('calls login on form submit', async () => {
    mockLogin.mockResolvedValueOnce(undefined);
    render(<Wrap/>);

    await userEvent.type(screen.getByPlaceholderText(/enter your email/i), 'alice@test.com');
    await userEvent.type(screen.getByPlaceholderText(/enter your password/i), 'password123');
    // Submit form directly
    const form = document.querySelector('form');
    form?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));

    await waitFor(() => expect(mockLogin).toHaveBeenCalledWith('alice@test.com', 'password123'));
  });

  it('shows error message on failed login', async () => {
    mockLogin.mockRejectedValueOnce(new Error('Invalid credentials'));
    render(<Wrap/>);

    await userEvent.type(screen.getByPlaceholderText(/enter your email/i), 'x@x.com');
    await userEvent.type(screen.getByPlaceholderText(/enter your password/i), 'wrong');
    const form = document.querySelector('form');
    form?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));

    await waitFor(() => expect(screen.getByText(/invalid credentials/i)).toBeInTheDocument());
  });
});
