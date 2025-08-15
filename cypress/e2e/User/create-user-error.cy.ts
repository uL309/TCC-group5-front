import { AUTH_TOKEN } from "cypress/support/token";
import RegistryUser from "../../support/pages/user/registryUser-page";
describe("Validação das mensagens de erro do cadastro do Engenheiro", () => {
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
        win.sessionStorage.setItem('auth-token', AUTH_TOKEN);
      }
    });
  });
  afterEach(() => {
    cy.clearCookies();
    cy.clearAllSessionStorage();
  });
  it("Deve apresentar mensagens de erro de campo obrigatório", () => {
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

 