import { AUTH_TOKEN } from "cypress/support/token";
import RegistryUser from "../../support/pages/supplier/registrySupplier-page";
describe("Teste de criar fornecedor", () => {
  beforeEach(() => {
    cy.visit('http://localhost:4200/login', {
      onBeforeLoad(win) {
        win.sessionStorage.setItem('auth-token', AUTH_TOKEN);
      }
    });
  });

  it("Deve criar um novo engenheiro", () => {
    RegistryUser.acessarDialogCadastroFornecedor();
    RegistryUser. cadastrarFornecedor();
  });
});

 