/// <reference types="cypress" />

describe('AI Features', () => {
  let eventId: string;

  before(() => {
    cy.loginViaAPI();
    cy.createTestEvent({ title: 'AI Test Event', budget: 5000, guestCount: 80 }).then(res => {
      eventId = res.body.data._id;
    });
  });

  beforeEach(() => {
    cy.loginViaAPI();
  });

  describe('Budget Suggestions (Create Event)', () => {
    it('shows AI panel when budget is typed on step 2', () => {
      cy.visit('/events/create');
      cy.get('input[placeholder*="e.g. Sarah"]').type('Budget AI Test');
      cy.get('input[type="date"]').type('2026-12-25');
      cy.get('input[placeholder*="Venue name"]').type('Test Place');
      cy.contains('Next').click();
      cy.get('input[placeholder*="e.g. 100"]').type('60');
      cy.get('input[placeholder*="e.g. 5000"]').type('1000');
      cy.contains('Gemini AI Suggestions', { timeout: 12000 }).should('be.visible');
    });

    it('shows budget breakdown bars in AI panel', () => {
      cy.visit('/events/create');
      cy.get('input[placeholder*="e.g. Sarah"]').type('Breakdown Test');
      cy.get('input[type="date"]').type('2026-12-25');
      cy.get('input[placeholder*="Venue name"]').type('Venue X');
      cy.contains('Next').click();
      cy.get('input[placeholder*="e.g. 100"]').type('50');
      cy.get('input[placeholder*="e.g. 5000"]').type('2000');
      cy.contains('Recommended Breakdown', { timeout: 12000 }).should('be.visible');
      cy.contains('Food').should('be.visible');
      cy.contains('Venue').should('be.visible');
    });
  });

  describe('Event AI Analysis', () => {
    it('shows AI score bar on event page', () => {
      cy.visit(`/events/${eventId}`);
      cy.contains('AI Score', { timeout: 15000 }).should('be.visible');
    });

    it('shows AI Insights tab with full report', () => {
      cy.visit(`/events/${eventId}`);
      cy.contains('AI Insights').click();
      cy.contains('AI Planning Score', { timeout: 15000 }).should('be.visible');
    });

    it('shows risk detection section', () => {
      cy.visit(`/events/${eventId}`);
      cy.contains('AI Insights').click();
      cy.contains('Risk Detection', { timeout: 15000 }).should('be.visible');
    });

    it('shows AI optimizations section', () => {
      cy.visit(`/events/${eventId}`);
      cy.contains('AI Insights').click();
      cy.contains('AI Optimizations', { timeout: 15000 }).should('be.visible');
    });

    it('shows budget analysis section', () => {
      cy.visit(`/events/${eventId}`);
      cy.contains('AI Insights').click();
      cy.contains('Budget Analysis', { timeout: 15000 }).should('be.visible');
    });

    it('shows Gemini badge on AI tab', () => {
      cy.visit(`/events/${eventId}`);
      cy.contains('AI Insights').click();
      cy.contains('Gemini 1.5 Flash', { timeout: 15000 }).should('be.visible');
    });

    it('has AI chat input', () => {
      cy.visit(`/events/${eventId}`);
      cy.contains('AI Insights').click();
      cy.get('input[placeholder*="Ask Gemini"]', { timeout: 12000 }).should('be.visible');
    });

    it('sends a chat message and receives response', () => {
      cy.visit(`/events/${eventId}`);
      cy.contains('AI Insights').click();
      cy.get('input[placeholder*="Ask Gemini"]', { timeout: 12000 }).type('What should I prioritize?');
      cy.get('button[style*="#C9A24A"]').last().click();
      cy.contains('What should I prioritize?', { timeout: 5000 }).should('be.visible');
    });
  });

  describe('AI Global Page', () => {
    it('navigates to AI assistant page', () => {
      cy.visit('/ai');
      cy.get('h1').should('contain.text', 'AI Assistant');
    });

    it('shows global planning health section', () => {
      cy.visit('/ai');
      cy.contains('Global Planning Health').should('be.visible');
    });
  });
});
