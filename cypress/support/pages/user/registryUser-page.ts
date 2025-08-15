import { ELEMENTSUSER } from "./element-registryUser";
const el= ELEMENTSUSER;

class RegistryUser {
    acessarDialogCadastroEngenheiro(){
        cy.visit("http://localhost:4200/private/engineer");
        cy.contains("button", "Novo Cadastro").click();
    }
    acessarDialogCadastroSupervisor(){
        cy.visit("http://localhost:4200/private/supervisor");
        cy.contains("button", "Novo Cadastro").click();
    }
        acessarDialogCadastroAuditor(){
        cy.visit("http://localhost:4200/private/auditor");
        cy.contains("button", "Novo Cadastro").click();
    }
    cadastrarEngenheiro(){
        cy.get(el.name).type("Marcel Engenheiro");
        cy.get(el.email).type("marcel-engenheiro@gmail.com");
        cy.get(el.CPF).type("78796118008");
        cy.get(el.firstAccess).click();
        cy.get(el.firstAccessYes).click();
        cy.get(el.password).type("Senha123");
  }
    cadastrarAuditor(){
        cy.get(el.name).type("Marcel Auditor");
        cy.get(el.email).type("marcel-auditor@gmail.com");
        cy.get(el.CPF).type("44265036040");
        cy.get(el.firstAccess).click();
        cy.get(el.firstAccessYes).click();
        cy.get(el.password).type("Senha123");
  }
    cadastrarSupervisor(){
        cy.get(el.name).type("Marcel Supervisor");
        cy.get(el.email).type("marcel-supervisor@gmail.com");
        cy.get(el.CPF).type("49601201009");
        cy.get(el.firstAccess).click();
        cy.get(el.firstAccessYes).click();
        cy.get(el.password).type("Senha123");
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

    verificarErroSenhaMinimo(){
        cy.get(el.password).type("senha");
        this.submeterCadastro();
        cy.get(el.passwordMinimun).should('be.visible')
    }
}
export default new RegistryUser();