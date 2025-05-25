import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RegistryClienteDialogComponent } from './registry-cliente-dialog.component';

describe('RegistryClienteDialogComponent', () => {
  let component: RegistryClienteDialogComponent;
  let fixture: ComponentFixture<RegistryClienteDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RegistryClienteDialogComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RegistryClienteDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
