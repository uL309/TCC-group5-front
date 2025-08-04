describe('Teste para apresentar lista de usuários', () => {
    //const tempoEsperado = Math.random() * 1000;
    it('Deve apresentar a lista de usuários', () => {
        
        cy.request({
            method: 'GET',
            url: 'http://localhost:8080/gel?role=ROLE_SUPERVISOR',
            headers: Cypress.env()
        }).then((response) => {
            expect(response.status).to.eq(200);
            expect(response.body).to.be.an('array');
            expect(response.body.length).to.be.greaterThan(0);
            //expect(response.duration).to.be.lte(tempoEsperado); 
            response.body.forEach(user => {
                expect(user).to.have.property('id');
                expect(user).to.have.property('email');
                expect(user).to.have.property('nome');
                expect(user).to.have.property('role');
            });
        })
    })
})
