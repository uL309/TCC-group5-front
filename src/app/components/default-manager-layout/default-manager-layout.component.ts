import { Component, EventEmitter, inject, Input, Output, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { MatButtonModule } from '@angular/material/button';
import { ThemeService } from '../../core/services/theme.service';
import {MatProgressSpinnerModule} from '@angular/material/progress-spinner';
import { Location } from '@angular/common';

@Component({
  selector: 'app-default-manager-layout',
  imports: [MatButtonModule, MatDividerModule, MatIconModule, MatProgressSpinnerModule],
  templateUrl: './default-manager-layout.component.html',
  styleUrl: './default-manager-layout.component.scss',
})
export class DefaultManagerLayoutComponent {
  themeService = inject(ThemeService);
  private location = inject(Location);

  @Input() title: string = '';
  @Input() primaryBtnText: string = '';
  @Input() secondaryBtnText: string = '';
  @Input() readonly loading = signal(false);
  @Input() showBackButton = true;
  @Output('submit') onSubmit = new EventEmitter();

  submit() {
    this.onSubmit.emit();
  }

  goBack() {
    this.location.back();
  }
}
