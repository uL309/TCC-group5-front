import { ELEMENTSUSER } from "./element-createCliente";
const el= ELEMENTSUSER;

class RegistryClient {
    acessarDialogCadastroCliente(){
        cy.visit("http://localhost:4200/private/cliente");
        cy.contains("button", "Novo Cliente").click();
    }
    cadastrarCliente(){
        cy.get(el.name).type("Marcel Cliente");
        cy.get(el.email).type("marcel-client@mail.com");
        cy.get(el.CPF).type("14374210083");
        cy.get(el.contact).type("11 8765-4321");
  }

  /*
    cadastrarUsuario(usuario){
        cy.get(el.name).type(usuario.nome);
        cy.get(el.email).type(usuario.email);
        cy.get(el.CPF).type(usuario.cpf);
        cy.get(el.registryButton).click();
           if (usuario.primeiro_acesso) {
        cy.get(el.firstAccessYes).click();
        } else {
        cy.get(el.firstAccessNo).click();
        }
        cy.get(el.password).type(usuario.senha);
  }*/

  submeterCadastro(){
    cy.get(el.registryButton).click();
  }

    verificarErroCampoObrigatorio(campo: any) {
        
        cy.get(el[`${campo}Error`]).should('be.visible');
    }


    verificarErroEmailInvalido() {
        cy.get(el.email).type("emailinvalido");
        this.submeterCadastro();
        cy.get(el.emailInvalid).should('be.visible');
    }

    verificarErroCPFMinimo() {
        cy.get(el.CPF).type("1");
        this.submeterCadastro();
        cy.get(el.CPFMinimun).should('be.visible');
    }

    verificarErroCPFInvalido() {
        cy.get(el.CPF).type("11111111111");
        this.submeterCadastro();
        cy.get(el.CPFInvalid).should('be.visible');
    }

    verificarErroContatoMinimo(){
        cy.get(el.contact).type("1");
        this.submeterCadastro();
        cy.get(el.contactMinimun).should('be.visible')
    }
        verificarErroContatoInvalido(){
        cy.get(el.contact).type("01234567890");
        this.submeterCadastro();
        cy.get(el.contactInvalid).should('be.visible')
    }
}
export default new RegistryClient();