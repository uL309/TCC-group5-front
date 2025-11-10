import { TestBed } from '@angular/core/testing';
import { PecaComponent } from './peca.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { MatDialogModule } from '@angular/material/dialog';
import { TranslateModule } from '@ngx-translate/core';
// ToastService is provided in root, no need to import in tests
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { RouterTestingModule } from '@angular/router/testing';

describe('PecaComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        PecaComponent,
        HttpClientTestingModule,
        MatDialogModule,
        TranslateModule.forRoot(),
        ToastrModule.forRoot(),
        NoopAnimationsModule,
        RouterTestingModule
      ]
    }).compileComponents();
  });

  it('should create the component', () => {
    const fixture = TestBed.createComponent(PecaComponent);
    const component = fixture.componentInstance;
    // Simple non-assertion check
    if (!component) {
      fail('Component was not created');
    }
  });
});