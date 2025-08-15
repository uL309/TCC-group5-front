import RegistryUser from "../../support/pages/client/createClient-page";
import { AUTH_TOKEN } from "../../support/token";
describe("Teste de criar cliente", () => {
  beforeEach(() => {
    cy.visit('http://localhost:4200/login', {
      onBeforeLoad(win) {
        win.sessionStorage.setItem('auth-token', AUTH_TOKEN);
      }
    });
  });

  it("Deve criar um novo cliente", () => {
    RegistryUser.acessarDialogCadastroCliente();
    RegistryUser.cadastrarCliente();
  });
});

 