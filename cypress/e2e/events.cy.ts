/// <reference types="cypress" />

describe('Events Management', () => {
  beforeEach(() => {
    cy.loginViaAPI();
    cy.visit('/dashboard');
  });

  describe('Events List', () => {
    it('navigates to events page', () => {
      cy.visit('/events');
      cy.get('h1').should('contain.text', 'Events');
    });

    it('shows New Event button', () => {
      cy.visit('/events');
      cy.contains('New Event').should('be.visible');
    });

    it('shows search input', () => {
      cy.visit('/events');
      cy.get('input[placeholder*="Search"]').should('be.visible');
    });

    it('shows type filter buttons', () => {
      cy.visit('/events');
      ['all','wedding','birthday','party','meeting'].forEach(type => {
        cy.contains(new RegExp(`^${type}$`, 'i')).should('be.visible');
      });
    });
  });

  describe('Create Event', () => {
    it('navigates to create event wizard', () => {
      cy.visit('/events/create');
      cy.get('h1').should('contain.text', 'Create Event');
    });

    it('shows 3-step progress indicator', () => {
      cy.visit('/events/create');
      cy.contains('Event Details').should('be.visible');
      cy.contains('Guest & Budget').should('be.visible');
      cy.contains('Review').should('be.visible');
    });

    it('shows event type options', () => {
      cy.visit('/events/create');
      ['wedding','birthday','party','meeting'].forEach(type => {
        cy.contains(new RegExp(type, 'i')).should('be.visible');
      });
    });

    it('moves to step 2 after filling step 1', () => {
      cy.visit('/events/create');
      cy.get('input[placeholder*="e.g. Sarah"]').type('My Test Event');
      cy.contains('wedding').click();
      cy.get('input[type="date"]').type('2026-12-25');
      cy.get('input[placeholder*="Venue name"]').type('Test Venue');
      cy.contains('Next').click();
      cy.contains('Guest & Budget').should('be.visible');
    });

    it('shows AI budget suggestion panel when budget is entered', () => {
      cy.visit('/events/create');
      cy.get('input[placeholder*="e.g. Sarah"]').type('AI Test Event');
      cy.get('input[type="date"]').type('2026-12-25');
      cy.get('input[placeholder*="Venue name"]').type('Test Location');
      cy.contains('Next').click();

      cy.get('input[placeholder*="e.g. 100"]').type('50');
      cy.get('input[placeholder*="e.g. 5000"]').type('3000');
      // Panel should appear (may need slight wait for debounce)
      cy.contains('Gemini AI Suggestions', { timeout: 10000 }).should('be.visible');
    });

    it('creates an event successfully from the wizard', () => {
      cy.visit('/events/create');
      cy.get('input[placeholder*="e.g. Sarah"]').type('Full Wizard Test');
      cy.get('input[type="date"]').type('2026-12-25');
      cy.get('input[placeholder*="Venue name"]').type('Grand Hall');
      cy.contains('Next').click();

      cy.get('input[placeholder*="e.g. 100"]').type('80');
      cy.get('input[placeholder*="e.g. 5000"]').type('5000');
      cy.contains('Next').click();

      cy.contains('Full Wizard Test').should('be.visible');
      cy.contains('Create Event').click();
      cy.url().should('match', /\/events\/[a-f0-9]+/);
    });
  });

  describe('Event Details', () => {
    it('shows event header with all fields', () => {
      cy.createTestEvent({ title: 'Detail Test Event' }).then(() => {
        cy.visit('/events');
        cy.contains('Detail Test Event').click();
        cy.contains('Detail Test Event').should('be.visible');
      });
    });

    it('shows all 5 tabs', () => {
      cy.createTestEvent({ title: 'Tab Test' }).then(() => {
        cy.visit('/events');
        cy.contains('Tab Test').click();
        ['Overview','Guests','Budget','Checklist','AI Insights'].forEach(tab => {
          cy.contains(tab).should('be.visible');
        });
      });
    });

    it('shows AI summary bar automatically', () => {
      cy.createTestEvent({ title: 'AI Bar Test' }).then(() => {
        cy.visit('/events');
        cy.contains('AI Bar Test').click();
        cy.contains('AI Score', { timeout: 12000 }).should('be.visible');
      });
    });
  });
});
