import Login from '../../support/pages/login/login-page';
describe('Teste de acesso tela login', () => {

  beforeEach(() => {
    Login.acessarPaginaDeCadastro();
  })
  it('Deve autenticar o usuário', () => {
    Login.preencherFormulario();

    //cy.login('marcel@gmail.com', 'Senha123');
    // da o get no campo de email e digita 'Marcel'
    //cy.get('#mat-input-0').type('marcel@gmail.com'); (Transformado em comando customizado)
    // da o get no campo de senha e digita 'senha'
    //cy.get('#mat-input-1').type('Senha123'); (Transformado em comando customizado)
    cy.get('button[aria-label="Mostrar/ocultar senha"]').click();
    //cy.contains('span', "Entrar agora").click();
    Login.submeterLogin();
  })
})
/*
describe('Abrir tela de esquecer senha', () => {
    it('Deve ir para o modal de esquecer senha', () => {
    cy.visit('http://localhost:4200/login');
    cy.contains('a', "Esqueceu sua senha?").click();
    cy.get('input[id="forgotpassword"]').type('usuario')
  })
})*/

/*
para rodar e abrir painel: npx cypress open
para rodar em modo headless: npx cypress run
para rodar um teste especifico: npx cypress run --spec .\cypress\e2e\login-correto.cy.js
Instalar o plugin mochawesome: npm install --save-dev mochawesome
*/