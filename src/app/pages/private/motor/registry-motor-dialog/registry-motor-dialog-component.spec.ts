import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RegistryMotorDialogComponent } from './registry-motor-dialog-component';

describe('RegistryMotorDialogComponent', () => {
  let component: RegistryMotorDialogComponent;
  let fixture: ComponentFixture<RegistryMotorDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RegistryMotorDialogComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RegistryMotorDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});