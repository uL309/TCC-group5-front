import { Component } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { Router } from '@angular/router';
import { UserService } from '../../../core/services/user.service';
import { Usuario } from '../../../interfaces/usuario';

let Lista_Usuarios: Usuario[] = [
  {Nome_Engenheiro: "João", ID_Engenheiro: "1", Email_Engenheiro: "Joao@gmail.com", Senha_Engenheiro: "Senha123",Role_Engenheiro: "1", Status_Engenheiro: "Ativo"},
  {Nome_Engenheiro: "Maria", ID_Engenheiro: "2", Email_Engenheiro: "Maria@gmail.com", Senha_Engenheiro: "Senha123",Role_Engenheiro: "2", Status_Engenheiro: "Inativo"}
];

@Component({
  selector: 'app-admin',
  imports: [MatFormFieldModule, MatInputModule, MatTableModule, MatButtonModule, MatMenuModule, MatIconModule],
  templateUrl: './admin.component.html',
  standalone: true,
  styleUrl: './admin.component.scss'
})
export class AdminComponent {
  displayedColumns: string[] = ['Nome_Engenheiro', 'Email_Engenheiro', 'Senha_Engenheiro', 'Role_Engenheiro', 'Status_Engenheiro', 'Acoes'];
  dataSource = new MatTableDataSource(Lista_Usuarios);

  formulario !: FormGroup
  constructor(private UserService: UserService, private formbuild : FormBuilder, private router : Router) {}

  ngOnInit(): void {
    this.listar();

    this.dataSource.filterPredicate = (data: any, filter: string) => {
      const lowerFilter = filter.toLowerCase();
      if (data.Status_Engenheiro?.toLowerCase() === lowerFilter) {
        return true;
      }

      return Object.keys(data).some((key) => {
        if (key === 'Status_Engenheiro') return false;
        return data[key]?.toString().toLowerCase().includes(lowerFilter);
      });
    };
  }

  listar() {
    this.UserService.listar().subscribe({
      next: (usuario) => {
        Lista_Usuarios = usuario;
        this.dataSource.data = Lista_Usuarios; // Atualize os dados no dataSource
      },
      error: (e) => console.error(e),
      complete: () => console.info('complete')
    });
  }

  filtrar(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
  }

  atualizarStatus(usuario: Usuario){
    if(usuario.Status_Engenheiro == "Ativo"){
      this.formulario = this.formbuild.group({
        Nome_Engenheiro: usuario.Nome_Engenheiro,
        ID_Engenheiro: usuario.ID_Engenheiro,
        Email_Engenheiro: usuario.Email_Engenheiro,
        Senha_Engenheiro: usuario.Senha_Engenheiro,
        Role_Engenheiro: usuario.Role_Engenheiro,
        Status_Engenheiro: "Inativo"
      })
      this.UserService.atualizar(this.formulario.value).subscribe(() => {
        console.log("Atualizado com sucesso!")
        console.log(usuario.Status_Engenheiro)
      })
    }
    else{
      this.formulario = this.formbuild.group({
        Nome_Engenheiro: usuario.Nome_Engenheiro,
        ID_Engenheiro: usuario.ID_Engenheiro,
        Email_Engenheiro: usuario.Email_Engenheiro,
        Senha_Engenheiro: usuario.Senha_Engenheiro,
        Role_Engenheiro: usuario.Role_Engenheiro,
        Status_Engenheiro: "Ativo"
      })
      this.UserService.atualizar(this.formulario.value).subscribe(() => {
        console.log("Atualizado com sucesso!")
        console.log(usuario.Status_Engenheiro)
      })
    }



  }
}
