/// <reference types="cypress" />

// Custom command: login via API and set localStorage
Cypress.Commands.add('loginViaAPI', (email = 'test@planit.com', password = 'password123') => {
  cy.request('POST', 'http://localhost:5000/api/auth/register', {
    name: 'Test User',
    email,
    password,
  }).then(res => {
    if (res.status === 201 || res.status === 200) {
      window.localStorage.setItem('planit_token', res.body.token);
      window.localStorage.setItem('planit_user', JSON.stringify(res.body.user));
    }
  });
  // If register fails (user exists), login instead
  cy.request({ method: 'POST', url: 'http://localhost:5000/api/auth/login', body: { email, password }, failOnStatusCode: false })
    .then(res => {
      if (res.status === 200) {
        window.localStorage.setItem('planit_token', res.body.token);
        window.localStorage.setItem('planit_user', JSON.stringify(res.body.user));
      }
    });
});

// Custom command: create a test event via API
Cypress.Commands.add('createTestEvent', (overrides = {}) => {
  const token = window.localStorage.getItem('planit_token');
  return cy.request({
    method: 'POST',
    url: 'http://localhost:5000/api/events',
    headers: { Authorization: `Bearer ${token}` },
    body: {
      title: 'Cypress Test Event',
      type: 'party',
      date: '2026-12-25',
      location: 'Test Venue',
      budget: 3000,
      guestCount: 50,
      ...overrides,
    },
  });
});

declare global {
  namespace Cypress {
    interface Chainable {
      loginViaAPI(email?: string, password?: string): Chainable<void>;
      createTestEvent(overrides?: Record<string, any>): Chainable<any>;
    }
  }
}
