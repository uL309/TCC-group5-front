import { ELEMENTSUSER } from "./element-supplier";
const el= ELEMENTSUSER;

class RegistrySupplier {
    acessarDialogCadastroFornecedor(){
        cy.visit("http://localhost:4200/private/fornecedor");
        cy.contains("button", "Novo Fornecedor").click();
    }
    cadastrarFornecedor(){
        cy.get(el.name).type("Marcel Fornecedor");
        cy.get(el.email).type("marcel-fornecedor@mail.com");
        cy.get(el.CNPJ).type("07947228000132");
        cy.get(el.contact).type("11 8765-4321");
        cy.get(el.category).click();
        cy.get(el.categoryHoses).click();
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

    verificarErroCampoObrigatorio(campo) {
        
        cy.get(el[`${campo}Error`]).should('be.visible');
    }


    verificarErroEmailInvalido() {
        cy.get(el.email).type("emailinvalido");
        this.submeterCadastro();
        cy.get(el.emailInvalid).should('be.visible');
    }

    verificarErroCNPJMinimo() {
        cy.get(el.CNPJ).type("1");
        this.submeterCadastro();
        cy.get(el.CNPJMinimun).should('be.visible');
    }

    verificarErroCNPJInvalido() {
        cy.get(el.CNPJ).type("11111111111111");
        this.submeterCadastro();
        cy.get(el.CNPJInvalid).should('be.visible');
    }

    verificarErroContatoMinimo(){
        cy.get(el.contact).type("1");
        this.submeterCadastro();
        cy.get(el.contactMinimun).should('be.visible')
    }
    verificarErroContatoInvalido(){
        cy.get(el.contact).type("0123456789");
        this.submeterCadastro();
        cy.get(el.contactInvalid).should('be.visible')
    }
}
export default new RegistrySupplier();