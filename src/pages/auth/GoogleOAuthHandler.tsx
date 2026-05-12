import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export const GoogleOAuthHandler: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');
    const userRaw = params.get('user');
    const error = params.get('error');

    if (error) {
      navigate('/login', { replace: true, state: { error } });
      return;
    }

    if (token && userRaw) {
      try {
        const user = JSON.parse(userRaw);
        localStorage.setItem('planit_token', token);
        localStorage.setItem('planit_user', JSON.stringify(user));
        window.location.href = '/dashboard';
        return;
      } catch {
        navigate('/login', { replace: true, state: { error: 'Failed to read Google login response.' } });
        return;
      }
    }

    navigate('/login', { replace: true, state: { error: 'Google login failed.' } });
  }, [navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-lightest">
      <div className="w-8 h-8 border-2 border-neutral-200 rounded-full animate-spin" style={{ borderTopColor:'#C9A24A' }}/>
    </div>
  );
};
