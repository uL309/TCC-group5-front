import RegistryUser from "../../support/pages/supplier/registrySupplier-page";
import { AUTH_TOKEN } from "../../support/token";
describe("Validação das mensagens de erro do cadastro do Fornecedor", () => {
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
  it("Deve apresentar a mensagem de campo obrigatório", () => {
    RegistryUser.acessarDialogCadastroFornecedor();
    RegistryUser.submeterCadastro();
    RegistryUser.verificarErroCampoObrigatorio("name");
    RegistryUser.verificarErroCampoObrigatorio("email");
    RegistryUser.verificarErroCampoObrigatorio("CNPJ");
    RegistryUser.verificarErroCampoObrigatorio("contact");
  });
it("Deve apresentar mensagem de erro de email inválido", () => {
      RegistryUser.acessarDialogCadastroFornecedor();
      RegistryUser.verificarErroEmailInvalido();
    });
  it("Deve apresentar mensagem de erro do tamanho incorreto do CNPJ", () => {
      RegistryUser.acessarDialogCadastroFornecedor();
      RegistryUser.verificarErroCNPJMinimo();
    });
    it("Deve apresentar mensagem de erro de CNPJ inválido", () => {
      RegistryUser.acessarDialogCadastroFornecedor();
      RegistryUser.verificarErroCNPJInvalido();
    });
    it("Deve apresentar mensagem de erro do tamanho incorreto do Contato", () => {
      RegistryUser.acessarDialogCadastroFornecedor();
      RegistryUser.verificarErroContatoMinimo();
    });
    it("Deve apresentar mensagem de erro quando o DDD não é valido", () => {
      RegistryUser.acessarDialogCadastroFornecedor();
      RegistryUser.verificarErroContatoInvalido();
    });
});

 