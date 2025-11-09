import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { RouterModule } from '@angular/router';

export type ButtonVariant = 'primary' | 'secondary' | 'link' | 'refresh' | 'download';
export type ButtonSize = 'small' | 'medium' | 'large';

@Component({
  selector: 'app-action-button',
  standalone: true,
  imports: [CommonModule, TranslateModule, RouterModule],
  templateUrl: './action-button.component.html',
  styleUrl: './action-button.component.scss',
})
export class ActionButtonComponent {
  @Input() icon: string = '';
  @Input() label: string = '';
  @Input() labelKey: string = '';
  @Input() variant: ButtonVariant = 'secondary';
  @Input() size: ButtonSize = 'medium';
  @Input() disabled: boolean = false;
  @Input() loading: boolean = false;
  @Input() routerLink?: string | string[];
  
  @Output() buttonClick = new EventEmitter<void>();

  onClick() {
    if (this.disabled || this.loading) {
      return;
    }
    this.buttonClick.emit();
  }
}

