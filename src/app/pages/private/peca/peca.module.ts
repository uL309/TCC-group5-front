import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PecaComponent } from './peca.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms'; // <-- Adicione ReactiveFormsModule
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { TranslateModule } from '@ngx-translate/core';
@NgModule({
  imports: [
    PecaComponent,
    CommonModule,
    FormsModule,
    ReactiveFormsModule, // <-- Adicione aqui
    MatTableModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    TranslateModule
  ],
  exports: [PecaComponent]
})
export class PecaModule { 
      openEditPecaDialog(): void {
    console.log('openEditPecaDialog called');
  }
}