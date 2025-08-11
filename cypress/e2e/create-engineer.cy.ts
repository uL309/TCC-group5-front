import RegistryUser from "../support/pages/create-user/registryUser-page";
describe("Teste de criar usuario - Engenheiro", () => {
  beforeEach(() => {
    cy.visit('http://localhost:4200/login', {
      onBeforeLoad(win) {
        win.sessionStorage.setItem('auth-token', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJsb2dpbi1hdXRoLUJhY2tlbmQiLCJzdWIiOiJyYWZhX2VsX2ZlbGlwZSthZG1pbkBob3RtYWlsLmNvbSIsInJvbGUiOiJST0xFX0FETUlOIiwiZmlyc3RBY2Nlc3MiOmZhbHNlLCJjcGYiOiIxNTM0NTY3ODkwMSIsImlkIjo0LCJleHAiOjE3NTQ4OTY0MTh9.R0WjEBfv-Y0xR4T99CuGpbKbmJFBTC44bD39oJT7kQQ');
      }
    });
  });

  it("Deve criar um novo engenheiro", () => {
    RegistryUser.acessarDialogCadastroEngenheiro();
    RegistryUser. cadastrarUsuario();
  });
  it("Deve desativar um usuário", () => {
    RegistryUser.acessarDialogCadastroEngenheiro();
  });
});

 