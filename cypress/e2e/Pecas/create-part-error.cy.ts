import { AUTH_TOKEN } from "cypress/support/token";
import RegistryUser from "../../support/pages/part/createPart-page";
describe("Validação de mensagens de erro do cadastro da Peça", () => {
  beforeEach(() => {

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
  it("Deve apresentar mensagens de erro de campo obrigatorio", () => {
    RegistryUser.acessarDialogCadastroPeca();
    RegistryUser.submeterCadastro();
    RegistryUser.verificarErroCampoObrigatorio('name');
    RegistryUser.verificarErroCampoObrigatorio('serie');
    RegistryUser.verificarErroCampoObrigatorio('data');
    RegistryUser.verificarErroCampoObrigatorio('category');
    RegistryUser.verificarErroCampoObrigatorio('supplier');
  });


});

 