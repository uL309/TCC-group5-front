describe('Teste de interface - Lista de Usuários', () => {
  beforeEach(() => {
    cy.visit('http://localhost:4200/login', {
      onBeforeLoad(win) {
        win.sessionStorage.setItem('auth-token', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJsb2dpbi1hdXRoLUJhY2tlbmQiLCJzdWIiOiJyYWZhX2VsX2ZlbGlwZSthZG1pbkBob3RtYWlsLmNvbSIsInJvbGUiOiJST0xFX0FETUlOIiwiZmlyc3RBY2Nlc3MiOmZhbHNlLCJjcGYiOiIxNTM0NTY3ODkwMSIsImlkIjo0LCJleHAiOjE3NTQ4OTY0MTh9.R0WjEBfv-Y0xR4T99CuGpbKbmJFBTC44bD39oJT7kQQ');
      }
    });
  });

  it('Deve exibir a lista de usuários na interface', () => {
    cy.visit("http://localhost:4200/private/engineer");
    cy.get('[data-cy="user-list"]').should('be.visible');
    cy.get('[data-cy="user-list"] tr.mat-row', { timeout: 10000 }).should('have.length.greaterThan', 0);

    cy.get('[data-cy="user-list"] tr.mat-row').each(($row) => {
  cy.wrap($row).within(() => {
    cy.get('td[data-cy="user-email"]').invoke('text').should('match', /\S/);
    cy.get('td[data-cy="user-role"]').invoke('text').should('match', /\S/);
    cy.get('td[data-cy="user-CPF"]').invoke('text').should('match', /\S/);
    cy.get('td[data-cy="user-status"]').invoke('text').should('match', /\S/);
  });
});
  });
});