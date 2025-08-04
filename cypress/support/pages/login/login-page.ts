import { ELEMENTS } from "./element-login";

const el = ELEMENTS ;

class Login {
    acessarPaginaDeCadastro(){
        cy.visit('http://localhost:4200/login');

    }
    preencherFormulario(){
        cy.get(el.email).type('marcel@email.com');
        cy.get(el.password).type('senha123');
    }
    submeterLogin(){
        cy.get(el.loginButton).click();
    }
}

export default new Login();