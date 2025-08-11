import RegistryUser from "../support/pages/supplier/registrySupplier-page";
describe("Teste de criar fornecedor", () => {
  beforeEach(() => {
    cy.visit('http://localhost:4200/login', {
      onBeforeLoad(win) {
        win.sessionStorage.setItem('auth-token', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJsb2dpbi1hdXRoLUJhY2tlbmQiLCJzdWIiOiJyYWZhX2VsX2ZlbGlwZSthZG1pbkBob3RtYWlsLmNvbSIsInJvbGUiOiJST0xFX0FETUlOIiwiZmlyc3RBY2Nlc3MiOmZhbHNlLCJjcGYiOiIxNTM0NTY3ODkwMSIsImlkIjo0LCJleHAiOjE3NTQ5NjU1MzB9.tyzaqD2u685jxXUwIQHyE9_a0cqh-l9dMzGJ_e3cmIw');
      }
    });
  });

  it("Deve criar um novo engenheiro", () => {
    RegistryUser.acessarDialogCadastroFornecedor();
    RegistryUser. cadastrarFornecedor();
  });
});

 