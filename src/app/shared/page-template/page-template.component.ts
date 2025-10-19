import { Component, EventEmitter, Input, Output, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-page-template',
  standalone: true,
  imports: [CommonModule, FormsModule, MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule, TranslateModule],
  templateUrl: './page-template.component.html',
  styleUrls: ['./page-template.component.scss']
})
export class PageTemplateComponent {
  @Input() title = '';
  @Input() searchValue = '';
  @Input() searchPlaceholderKey?: string;
  @Input() showFilter = true;

  @Output() searchChange = new EventEmitter<string>();
  @Output() toggleFilter = new EventEmitter<void>();
  @Output() export = new EventEmitter<void>();
  @Output() refresh = new EventEmitter<void>();
  @Output() createNew = new EventEmitter<void>();
  @Output() toolbarReady = new EventEmitter<HTMLElement>();

  @ViewChild('toolbarRight', { read: ElementRef, static: true }) toolbarRightRef?: ElementRef;

  onSearchInput(v: string) { this.searchChange.emit(v); }
  ngAfterViewInit(): void {
    try {
      if (this.toolbarRightRef && this.toolbarRightRef.nativeElement) this.toolbarReady.emit(this.toolbarRightRef.nativeElement as HTMLElement);
    } catch (e) {}
  }

  // handle filter button clicks: stop event bubbling so parent document click handlers
  // don't immediately close the floating panel. Emit toggle after micro delay so
  // the panel DOM can be created before any parent click logic runs.
  onFilterClick(event: Event) {
    try {
      event.stopPropagation();
    } catch (e) {}
    // micro delay ensures parent toggles see the new DOM state when positioning
    setTimeout(() => this.toggleFilter.emit(), 40);
  }
}
