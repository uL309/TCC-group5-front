import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DefaultManagerLayoutComponent } from './default-manager-layout.component';

describe('DefaultManagerLayoutComponent', () => {
  let component: DefaultManagerLayoutComponent;
  let fixture: ComponentFixture<DefaultManagerLayoutComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DefaultManagerLayoutComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DefaultManagerLayoutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
