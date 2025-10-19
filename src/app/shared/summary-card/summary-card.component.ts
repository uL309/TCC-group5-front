import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
    selector: 'app-summary-card',
    standalone: true,
    templateUrl: './summary-card.component.html',
    styleUrls: ['./summary-card.component.scss'],
    imports: [CommonModule]
})
export class SummaryCardComponent {
    @Input() label = '';
    @Input() value: any;
    @Input() color: 'purple' | 'green' | 'orange' | 'red' = 'purple';
}
