/// <reference types="cypress" />

describe('Guest Management', () => {
  let eventId: string;

  before(() => {
    cy.loginViaAPI();
    cy.createTestEvent({ title: 'Guest Test Event' }).then(res => {
      eventId = res.body.data._id;
    });
  });

  beforeEach(() => {
    cy.loginViaAPI();
  });

  it('shows guests tab with Add Guest button', () => {
    cy.visit(`/events/${eventId}`);
    cy.contains('Guests').click();
    cy.contains('Add Guest').should('be.visible');
  });

  it('shows Import CSV button', () => {
    cy.visit(`/events/${eventId}`);
    cy.contains('Guests').click();
    cy.contains('Import CSV').should('be.visible');
  });

  it('adds a guest manually', () => {
    cy.visit(`/events/${eventId}`);
    cy.contains('Guests').click();
    cy.contains('Add Guest').click();

    cy.get('input[placeholder*="Guest name"]').type('Cypress Guest');
    cy.get('input[placeholder*="Phone"]').type('+96171234567');
    cy.get('input[placeholder*="Email"]').type('cypress@test.com');
    cy.contains('button', 'Add Guest').click();

    cy.contains('Cypress Guest', { timeout: 6000 }).should('be.visible');
  });

  it('shows guest RSVP status selector', () => {
    cy.visit(`/events/${eventId}`);
    cy.contains('Guests').click();
    cy.get('select').first().should('be.visible');
  });

  it('shows WhatsApp icon for each guest', () => {
    cy.visit(`/events/${eventId}`);
    cy.contains('Guests').click();
    cy.contains('Cypress Guest').should('be.visible');
    // WhatsApp button (MessageCircle icon) should be in guest row
    cy.get('[title="Send WhatsApp invitation"]').should('exist');
  });

  it('shows guest statistics cards', () => {
    cy.visit(`/events/${eventId}`);
    cy.contains('Guests').click();
    cy.contains('Total').should('be.visible');
    cy.contains('Accepted').should('be.visible');
    cy.contains('Pending').should('be.visible');
  });
});
