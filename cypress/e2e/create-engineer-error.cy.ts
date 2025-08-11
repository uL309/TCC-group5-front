import RegistryUser from "../support/pages/create-user/registryUser-page";
describe("Teste de criar usuario - Engenheiro", () => {
  beforeEach(() => {
   /* cy.visit('http://localhost:4200/login');
    cy.intercept('POST', 'http://localhost:8080/login').as('LoginSuccess');
    cy.login("rafa_el_felipe+admin@hotmail.com", "Senha123");
    cy.contains('span', "Entrar agora").click();
    cy.wait('@LoginSuccess');
    // Aguarde a URL mudar para a área restrita
    cy.url().should('include', '/private');*/
    cy.visit('http://localhost:4200/login', {
      onBeforeLoad(win) {
        win.sessionStorage.setItem('auth-token', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJsb2dpbi1hdXRoLUJhY2tlbmQiLCJzdWIiOiJyYWZhX2VsX2ZlbGlwZSthZG1pbkBob3RtYWlsLmNvbSIsInJvbGUiOiJST0xFX0FETUlOIiwiZmlyc3RBY2Nlc3MiOmZhbHNlLCJjcGYiOiIxNTM0NTY3ODkwMSIsImlkIjo0LCJleHAiOjE3NTQ4OTY0MTh9.R0WjEBfv-Y0xR4T99CuGpbKbmJFBTC44bD39oJT7kQQ');
      }
    });
  });
  afterEach(() => {
    cy.clearCookies();
    cy.clearAllSessionStorage();
  });
  it("Deve apresentar mensagens de erro", () => {
    RegistryUser.acessarDialogCadastroEngenheiro();
    RegistryUser.submeterCadastro();
    RegistryUser.verificarErroCampoObrigatorio('name');
    RegistryUser.verificarErroCampoObrigatorio('email');
    RegistryUser.verificarErroCampoObrigatorio('CPF');
    RegistryUser.verificarErroCampoObrigatorio('password');
    RegistryUser.verificarErroCampoObrigatorio('firstAccess');
  });

  it("Deve apresentar mensagem de erro de email inválido", () => {
    RegistryUser.acessarDialogCadastroEngenheiro();
    RegistryUser.verificarErroEmailInvalido();
  });

  it("Deve apresentar mensagem de erro de CPF inválido", () => {
    RegistryUser.acessarDialogCadastroEngenheiro();
    RegistryUser.verificarErroCPFInvalido();
  });
   it("Deve apresentar mensagem de erro de CPF minimo", () => {
    RegistryUser.acessarDialogCadastroEngenheiro();
    RegistryUser.verificarErroCPFMinimo();
  });
   it("Deve apresentar mensagem de erro de Senha minima", () => {
    RegistryUser.acessarDialogCadastroEngenheiro();
    RegistryUser.verificarErroSenhaMinimo();
  });

});

 