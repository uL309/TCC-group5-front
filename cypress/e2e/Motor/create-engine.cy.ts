import RegistryUser from "../../support/pages/engine/registryEngine-page";
import { AUTH_TOKEN } from "../../support/token";
describe("Teste de criar motor", () => {
  beforeEach(() => {
    cy.visit('http://localhost:4200/login', {
      onBeforeLoad(win) {
        win.sessionStorage.setItem('auth-token', AUTH_TOKEN);
      }
    });
  });

  it("Deve criar um novo engenheiro", () => {
    RegistryUser.acessarDialogCadastroMotor();
    RegistryUser. cadastrarMotor();
  });
});

 