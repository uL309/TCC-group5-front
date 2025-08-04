import RegistryUser from "../support/pages/create-user/registryUser-page";
describe("Teste de criar usuario - Engenheiro", () => {
  beforeEach(() => {
    cy.visit('http://localhost:4200/login', {
      onBeforeLoad(win) {
        win.sessionStorage.setItem('auth-token', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJsb2dpbi1hdXRoLUJhY2tlbmQiLCJzdWIiOiJyYWZhX2VsX2ZlbGlwZSthZG1pbkBob3RtYWlsLmNvbSIsInJvbGUiOiJST0xFX0FETUlOIiwiZmlyc3RBY2Nlc3MiOmZhbHNlLCJjcGYiOiIxNTM0NTY3ODkwMSIsImlkIjo0LCJleHAiOjE3NTQzMDg1MzR9.5Cr3dJA3TiJqE3U3jlbrtsKs6hmZvk_UjLcke9jsuI0');
      }
    });
    cy.visit('http://localhost:4200/private/engineer');
  });

  it("Deve criar um novo engenheiro", () => {
    RegistryUser.acessarDialogCadastro();
    RegistryUser. cadastrarUsuario();
  });
});

 