import { ELEMENTSUSER } from "./element-registryEngine";
const el= ELEMENTSUSER;

class RegistryMotor {
    acessarDialogCadastroMotor(){
        cy.visit("http://localhost:4200/private/motor");
        cy.contains("button", "Novo Motor").click();
    }

    cadastrarMotor(){
        cy.get(el.marca).type("Marca motor");
        cy.get(el.serie).type("serie123");
        cy.get(el.data).click();
        cy.get('.mat-calendar-period-button').click();
        cy.get('.mat-calendar-body-cell').contains('2023').click();
         cy.get('.mat-calendar-body-cell').contains('MAR.').click(); // ou 'Mar' dependendo do locale

        cy.get('.mat-calendar-body-cell').contains('10').click();
         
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
export default new RegistryMotor();