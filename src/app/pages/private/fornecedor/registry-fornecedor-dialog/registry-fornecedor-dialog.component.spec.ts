import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RegistryFornecedorDialogComponent } from './registry-fornecedor-dialog.component';

describe('RegistryFornecedorDialogComponent', () => {
  let component: RegistryFornecedorDialogComponent;
  let fixture: ComponentFixture<RegistryFornecedorDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RegistryFornecedorDialogComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RegistryFornecedorDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
