import { Component, EventEmitter, inject, Input, Output, signal, OnInit, OnDestroy } from '@angular/core';
import { AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { TranslateModule } from '@ngx-translate/core';
import { MatDividerModule } from '@angular/material/divider';
import { MatButtonModule } from '@angular/material/button';
import { ThemeService } from '../../core/services/theme.service';
import {MatProgressSpinnerModule} from '@angular/material/progress-spinner';

@Component({
  selector: 'app-default-login-layout',
  imports: [CommonModule, MatButtonModule, MatDividerModule, MatIconModule, MatProgressSpinnerModule, TranslateModule],
  templateUrl: './default-login-layout.component.html',
  styleUrl: './default-login-layout.component.scss',
})
export class DefaultLoginLayoutComponent {
  themeService = inject(ThemeService);

  @Input() title: string = '';
  @Input() subtitle: string = '';
  @Input() primaryBtnText: string = '';
  @Input() secondaryBtnText: string = '';
  @Input() readonly loading = signal(false);
  @Output('submit') onSubmit = new EventEmitter();

  slides = [
  { image: '/assets/img/airplane-track.png' },
  { image: '/assets/img/airplane-slide-1.png' },
  { image: '/assets/img/airplane-slide-2.png' },
  ];

  currentSlide = signal(0);
  private carouselInterval: any;
  readonly loaded = signal(false);
  readonly contentVisible = signal(false);

  submit() {
    this.onSubmit.emit();
  }

  ngOnInit(): void {
    this.startCarousel();
  // trigger divider grow animation after a short delay so CSS transitions run
  setTimeout(() => this.loaded.set(true), 120);
  // show form content after divider transition (approx 700ms) + small buffer
  setTimeout(() => this.contentVisible.set(true), 1050);
  }

  ngOnDestroy(): void {
    if (this.carouselInterval) {
      clearInterval(this.carouselInterval);
    }
  }

  startCarousel() {
    this.carouselInterval = setInterval(() => {
      this.currentSlide.update((v) => (v + 1) % this.slides.length);
    }, 5000);
  }
}
