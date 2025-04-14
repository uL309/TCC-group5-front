import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DefaultPrivateLayoutComponent } from './default-private-layout.component';

describe('DefaultPrivateLayoutComponent', () => {
  let component: DefaultPrivateLayoutComponent;
  let fixture: ComponentFixture<DefaultPrivateLayoutComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DefaultPrivateLayoutComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DefaultPrivateLayoutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
