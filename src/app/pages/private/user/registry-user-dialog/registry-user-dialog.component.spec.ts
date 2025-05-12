import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RegistryUserDialogComponent } from './registry-user-dialog.component';

describe('RegistryUserDialogComponent', () => {
  let component: RegistryUserDialogComponent;
  let fixture: ComponentFixture<RegistryUserDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RegistryUserDialogComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RegistryUserDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
