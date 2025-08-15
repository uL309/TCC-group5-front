import RegistryUser from "../../support/pages/client/createClient-page";
import { AUTH_TOKEN } from "../../support/token";
describe("Validação das mensagens de erro do cadastro do Cliente", () => {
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
    RegistryUser.acessarDialogCadastroCliente();
    RegistryUser.submeterCadastro();
    RegistryUser.verificarErroCampoObrigatorio("name");
    RegistryUser.verificarErroCampoObrigatorio("email");
    RegistryUser.verificarErroCampoObrigatorio("CPF");
    RegistryUser.verificarErroCampoObrigatorio("contact");
  });
it("Deve apresentar mensagem de erro de email inválido", () => {
      RegistryUser.acessarDialogCadastroCliente();
      RegistryUser.verificarErroEmailInvalido();
    });
  it("Deve apresentar mensagem de erro do tamanho incorreto do CPF", () => {
      RegistryUser.acessarDialogCadastroCliente();
      RegistryUser.verificarErroCPFMinimo();
    });
    it("Deve apresentar mensagem de erro de CPF inválido", () => {
      RegistryUser.acessarDialogCadastroCliente();
      RegistryUser.verificarErroCPFInvalido();
    });
    it("Deve apresentar mensagem de erro do tamanho incorreto do Contato", () => {
      RegistryUser.acessarDialogCadastroCliente();
      RegistryUser.verificarErroContatoMinimo();
    });
    it("Deve apresentar mensagem de erro quando o DDD não é valido", () => {
      RegistryUser.acessarDialogCadastroCliente();
      RegistryUser.verificarErroContatoInvalido();
    });
});

 