import { Component, EventEmitter, inject, Input, Output, signal, OnInit, OnDestroy } from '@angular/core';
import { AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { MatButtonModule } from '@angular/material/button';
import { ThemeService } from '../../core/services/theme.service';
import {MatProgressSpinnerModule} from '@angular/material/progress-spinner';

@Component({
  selector: 'app-default-login-layout',
  imports: [CommonModule, MatButtonModule, MatDividerModule, MatIconModule, MatProgressSpinnerModule],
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

  // Simple carousel state
  slides = [
    {
      image: '/assets/img/airplane-track.png',
      title: 'A new way to experience real estate',
      subtitle: 'in the infinite virtual space.',
    },
    {
      image: '/assets/img/airplane-slide-1.png',
      title: 'Rastreie. Audite. Garanta conformidade',
      subtitle: 'Cada motor, peça e registro sob controle',
    },
    {
      image: '/assets/img/airplane-slide-2.png',
      title: 'Gestão técnica simplificada',
      subtitle: 'Auditorias e rastreio integrados ao fluxo de manutenção',
    },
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
