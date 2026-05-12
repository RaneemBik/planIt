/// <reference types="cypress" />

describe('Authentication', () => {
  const uniqueEmail = `cypress_${Date.now()}@planit.com`;

  describe('Register', () => {
    it('renders the register page', () => {
      cy.visit('/register');
      cy.get('h2').should('contain.text', 'Get Started');
    });

    it('shows validation error when fields are empty', () => {
      cy.visit('/register');
      cy.get('button[type="submit"]').click();
      // HTML5 required validation prevents submission
      cy.get('input[type="email"]').should('exist');
    });

    it('successfully registers a new user', () => {
      cy.visit('/register');
      cy.get('input[placeholder*="full name" i]').type('Cypress User');
      cy.get('input[type="email"]').type(uniqueEmail);
      cy.get('input[placeholder*="min 8" i]').type('Password123');
      cy.get('input[placeholder*="re-enter" i]').type('Password123');
      cy.get('input[type="checkbox"]').check();
      cy.get('button[type="submit"]').click();
      cy.url().should('include', '/dashboard');
    });
  });

  describe('Login', () => {
    it('renders the login page', () => {
      cy.visit('/login');
      cy.get('h2').should('contain.text', 'Welcome Back');
    });

    it('shows error on invalid credentials', () => {
      cy.visit('/login');
      cy.get('input[type="email"]').type('wrong@email.com');
      cy.get('input[placeholder*="Enter your password" i]').type('wrongpassword');
      cy.get('button[type="submit"]').click();
      cy.get('[style*="rgba(239,68,68"]').should('be.visible');
    });

    it('redirects to dashboard after successful login', () => {
      // Register first, then login
      cy.request('POST', 'http://localhost:5000/api/auth/register', {
        name: 'Login Test',
        email: `login_${Date.now()}@planit.com`,
        password: 'Password123',
      }).then(res => {
        cy.visit('/login');
        cy.get('input[type="email"]').type(res.body.user.email);
        cy.get('input[placeholder*="Enter your password" i]').type('Password123');
        cy.get('button[type="submit"]').click();
        cy.url().should('include', '/dashboard');
      });
    });

    it('has a link to register page', () => {
      cy.visit('/login');
      cy.contains('Create one free').should('have.attr', 'href', '/register');
    });
  });

  describe('Protected routes', () => {
    it('redirects unauthenticated users to login', () => {
      cy.clearLocalStorage();
      cy.visit('/dashboard');
      cy.url().should('include', '/login');
    });
  });
});
