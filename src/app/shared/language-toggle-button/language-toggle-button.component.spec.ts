import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LanguageToggleButtonComponent } from './language-toggle-button.component';

describe('LanguageToggleButtonComponent', () => {
  let component: LanguageToggleButtonComponent;
  let fixture: ComponentFixture<LanguageToggleButtonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LanguageToggleButtonComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LanguageToggleButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
