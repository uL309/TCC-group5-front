/*describe('Teste de acesso tela login', () => {
  beforeEach(() => {
    cy.visit('http://localhost:4200/login');
    //cy.intercept('POST', 'https://adopet-api-i8qu.onrender.com/adotante/login')
  })
  it('Deve apresentar mensagem de erro', () => {
    cy.contains('span', "Entrar agora").click();
    cy.get('#mat-mdc-error-0').should('be.visible');
    cy.get('#mat-mdc-error-1').should('be.visible');
  })

})*/

describe('Teste de acesso tela login', () => {
    beforeEach(() => {
    cy.visit('http://localhost:4200/login');
    cy.intercept('POST', 'http://localhost:8080/login', {
      statusCode: 403,}).as('loginError');
  })
  it('Deve apresentar mensagem de erro de login incorreto', () => {
    cy.login('a@gmail.com', 'senha123');
    cy.contains('span', "Entrar agora").click();
    cy.wait('@loginError');
    cy.get('#mat-mdc-error-2').should('be.visible');
  })
})