import RegistryUser from "../../support/pages/user/registryUser-page";
import { AUTH_TOKEN } from "../../support/token";
describe("Teste de criar usuario - Engenheiro", () => {
  beforeEach(() => {
    cy.visit('http://localhost:4200/login', {
      onBeforeLoad(win) {
        win.sessionStorage.setItem('auth-token', AUTH_TOKEN);
      }
    });
  });

  it("Deve criar um novo engenheiro", () => {
    RegistryUser.acessarDialogCadastroEngenheiro();
    RegistryUser. cadastrarEngenheiro();
  });
  it("Deve criar um novo auditor", () => {
    RegistryUser.acessarDialogCadastroAuditor();
    RegistryUser.cadastrarAuditor();
  });
  it("Deve criar um novo supervisor", () => {
    RegistryUser.acessarDialogCadastroSupervisor();
    RegistryUser.cadastrarSupervisor();
  })
});

 