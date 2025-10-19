import { CommonModule } from '@angular/common';
import { Component, Input, HostBinding, AfterViewInit } from '@angular/core';

@Component({
    selector: 'app-summary-card',
    standalone: true,
    templateUrl: './summary-card.component.html',
    styleUrls: ['./summary-card.component.scss'],
    imports: [CommonModule]
})
export class SummaryCardComponent implements AfterViewInit {
    @Input() label = '';
    @Input() value: any;
    @Input() color: 'purple' | 'green' | 'orange' | 'red' = 'purple';

    // add ready class after view init to trigger entry animation
    @HostBinding('class.ready') ready = false;

    ngAfterViewInit(): void {
        // respect users who prefer reduced motion
        const prefersReduced = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (prefersReduced) {
            this.ready = true;
            return;
        }
        // small timeout so transition runs after component paint
        setTimeout(() => { this.ready = true; }, 30);
    }
}
