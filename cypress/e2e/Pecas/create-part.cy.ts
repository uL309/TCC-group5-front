import { AUTH_TOKEN } from "cypress/support/token";
import RegistryUser from "../../support/pages/part/createPart-page";
describe("Teste de criar peça", () => {
  beforeEach(() => {
    cy.visit('http://localhost:4200/login', {
      onBeforeLoad(win) {
        win.sessionStorage.setItem('auth-token', AUTH_TOKEN);
      }
    });
  });

  it("Deve criar uma nova peça", () => {
    RegistryUser.acessarDialogCadastroPeca();
    RegistryUser. cadastrarPeca();
  });
});

 