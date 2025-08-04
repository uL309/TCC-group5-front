import RegistryUser from "../support/pages/create-user/registryUser-page";
describe("Teste de criar usuario - Engenheiro", () => {
  beforeEach(() => {
    cy.visit('http://localhost:4200/login');
    cy.intercept('POST', 'http://localhost:8080/login').as('LoginSuccess');
    cy.login("rafa_el_felipe+admin@hotmail.com", "Senha123");
    cy.contains('span', "Entrar agora").click();
    cy.wait('@LoginSuccess');
    // Aguarde a URL mudar para a área restrita
    cy.url().should('include', '/private');
  });

  it("Deve criar um novo engenheiro", () => {
    RegistryUser.acessarDialogCadastro();
    RegistryUser. cadastrarUsuario();
  });
});

 