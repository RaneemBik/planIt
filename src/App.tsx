import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LanguageProvider } from './contexts/LanguageContext';
import { AppProvider, useApp } from './contexts/AppContext';
import { LandingPage }       from './pages/LandingPage';
import { LoginPage }         from './pages/auth/LoginPage';
import { RegisterPage }      from './pages/auth/RegisterPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { ResetPasswordPage }  from './pages/auth/ResetPasswordPage';
import { RsvpPage }          from './pages/rsvp/RsvpPage';
import { AppLayout }         from './components/layout/AppLayout';
import { Dashboard }         from './pages/dashboard/Dashboard';
import { EventsList }        from './pages/events/EventsList';
import { CreateEvent }       from './pages/events/CreateEvent';
import { EventDetails }      from './pages/events/EventDetails';
import { CalendarPage }      from './pages/calendar/CalendarPage';
import { AIPage }            from './pages/ai/AIPage';
import { ProfilePage }       from './pages/profile/ProfilePage';
import { SettingsPage }      from './pages/settings/SettingsPage';
import { GalleryPage }       from './pages/gallery/GalleryPage';
import { GoogleOAuthHandler } from './pages/auth/GoogleOAuthHandler';
import { CheckInPage }       from './pages/checkin/CheckInPage';
import { UpgradePage }       from './pages/upgrade/UpgradePage';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, authLoading } = useApp();
  if (authLoading) return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-lightest">
      <div className="w-8 h-8 border-2 border-neutral-200 rounded-full animate-spin" style={{ borderTopColor:'#C9A24A' }}/>
    </div>
  );
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
}

function AppRoutes() {
  const { isAuthenticated } = useApp();
  return (
    <Routes>
      <Route path="/"         element={<LandingPage />} />
      <Route path="/gallery"  element={<GalleryPage />} />
      <Route path="/oauth/google" element={<GoogleOAuthHandler />} />
      <Route path="/login"            element={isAuthenticated ? <Navigate to="/dashboard"/> : <LoginPage />} />
      <Route path="/register"         element={isAuthenticated ? <Navigate to="/dashboard"/> : <RegisterPage />} />
      <Route path="/forgot-password"  element={isAuthenticated ? <Navigate to="/dashboard"/> : <ForgotPasswordPage />} />
      <Route path="/reset-password"   element={<ResetPasswordPage />} />
      <Route path="/rsvp/:guestId" element={<RsvpPage />} />
      <Route path="/checkin/:eventId" element={<ProtectedRoute><AppLayout><CheckInPage /></AppLayout></ProtectedRoute>} />
      <Route path="/dashboard"     element={<ProtectedRoute><AppLayout><Dashboard /></AppLayout></ProtectedRoute>} />
      <Route path="/events"        element={<ProtectedRoute><AppLayout><EventsList /></AppLayout></ProtectedRoute>} />
      <Route path="/events/create" element={<ProtectedRoute><AppLayout><CreateEvent /></AppLayout></ProtectedRoute>} />
      <Route path="/events/:id"    element={<ProtectedRoute><AppLayout><EventDetails /></AppLayout></ProtectedRoute>} />
      <Route path="/calendar"      element={<ProtectedRoute><AppLayout><CalendarPage /></AppLayout></ProtectedRoute>} />
      <Route path="/ai"            element={<ProtectedRoute><AppLayout><AIPage /></AppLayout></ProtectedRoute>} />
      <Route path="/profile"       element={<ProtectedRoute><AppLayout><ProfilePage /></AppLayout></ProtectedRoute>} />
      <Route path="/settings"      element={<ProtectedRoute><AppLayout><SettingsPage /></AppLayout></ProtectedRoute>} />
      <Route path="/upgrade"       element={<ProtectedRoute><AppLayout><UpgradePage /></AppLayout></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AppProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </AppProvider>
    </LanguageProvider>
  );
}
