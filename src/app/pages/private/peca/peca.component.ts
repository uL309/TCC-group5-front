import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatButtonModule } from '@angular/material/button';
import { MatNativeDateModule } from '@angular/material/core';
import { ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-peca',
  templateUrl: './peca.component.html',
  styleUrls: ['./peca.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatButtonModule,
    MatNativeDateModule,
    ReactiveFormsModule
  ]
})
export class PecaComponent implements OnInit {
openEditPecaDialog() {
throw new Error('Method not implemented.');
}
  pecaForm!: FormGroup;

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.pecaForm = this.fb.group({
      nome: ['', Validators.required],
      num_serie: ['', Validators.required],
      data_aquisicao: ['', Validators.required],
      status: ['', Validators.required],
      categoria: ['', Validators.required],
      id_engenheiro: [null, [Validators.required, Validators.min(1)]],
    });
  }

  onSubmit(): void {
    if (this.pecaForm.valid) {
      // Aqui você pode enviar os dados para o backend
      console.log('Dados da peça:', this.pecaForm.value);
      // Exemplo: this.pecaService.registrarPeca(this.pecaForm.value).subscribe(...)
    }
  }
}

// If you still need a module for some reason, import the standalone component instead of declaring it
@NgModule({
  imports: [
    PecaComponent
  ]
})
export class PecaModule { }