import { ELEMENTSUSER } from "./element-createPart";
const el= ELEMENTSUSER;

class RegistryPeca {
    acessarDialogCadastroPeca(){
        cy.visit("http://localhost:4200/private/peca");
        cy.contains("button", "Nova Peça").click();
    }

    cadastrarPeca(){
        cy.get(el.name).type("Peça motor");
        cy.get(el.serie).type("serie123");
        cy.get(el.data).click();
        cy.get('.mat-calendar-period-button').click();
        cy.get('.mat-calendar-body-cell').contains('2023').click();
         cy.get('.mat-calendar-body-cell').contains('MAR.').click(); // ou 'Mar' dependendo do locale
        cy.get('.mat-calendar-body-cell').contains('10').click();
        cy.get(el.category).click();
        cy.get(el.categoryHoses).click();
        cy.get(el.supplier).click();
        cy.get(el.supplierOption).click();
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
}
export default new RegistryPeca();