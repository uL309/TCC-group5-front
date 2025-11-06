import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { TranslateModule } from '@ngx-translate/core';
import { LanguageService } from '../../core/services/language.service';

export interface FilterModel {
  selectedColumns: string[];
  statusFilter: 'all' | 'active' | 'inactive';
  dateFrom?: string | null;
  dateTo?: string | null;
  searchValue?: string;
}

@Component({
  selector: 'app-filter-panel',
  standalone: true,
  imports: [CommonModule, FormsModule, MatButtonModule, MatCheckboxModule, MatIconModule, MatDatepickerModule, MatNativeDateModule, MatFormFieldModule, MatInputModule, TranslateModule],
  templateUrl: './filter-panel.component.html',
  styleUrls: ['./filter-panel.component.scss'],
})
export class FilterPanelComponent implements OnInit {
  @Input() columns: string[] = [];
  @Input() selectedColumns: string[] = [];
  @Input() columnLabels?: { [key: string]: string } | null = null;
  @Input() statusFilter: 'all' | 'active' | 'inactive' = 'all';
  @Input() dateFrom?: string | null = null;
  @Input() dateTo?: string | null = null;
  @Input() searchValue: string = '';

  @Output() apply = new EventEmitter<FilterModel>();
  @Output() close = new EventEmitter<void>();

  private languageService = inject(LanguageService);

  // local editable copies
  localSelected = new Set<string>();
  localStatus: 'all'|'active'|'inactive' = 'all';
  localFrom: Date | null = null;
  localTo: Date | null = null;
  localSearch = '';

  ngOnInit(): void {
    this.localSelected = new Set(this.selectedColumns || []);
    this.localStatus = this.statusFilter || 'all';
    
    // Parse datas localmente para evitar problemas de timezone
    // Lida com formatos: yyyy-MM-dd (backend), dd/MM/yyyy (pt/es), yyyy/MM/dd (en)
    const parseDateForInput = (dateInput: string | Date | null | undefined): Date | null => {
      if (!dateInput) return null;
      // Se já for uma data, retorna
      if (dateInput instanceof Date) return dateInput;
      
      if (typeof dateInput === 'string') {
        const lang = this.languageService.currentLang();
        const locale = this.languageService.getLocaleForLang(lang);
        
        // Tenta detectar o formato baseado no separador e posição dos números
        const parts = dateInput.split(/[/-]/);
        
        if (parts.length === 3) {
          const part1 = parseInt(parts[0], 10);
          const part2 = parseInt(parts[1], 10);
          const part3 = parseInt(parts[2], 10);
          
          if (isNaN(part1) || isNaN(part2) || isNaN(part3)) {
            return new Date(dateInput); // Fallback
          }
          
          // Se part1 tem 4 dígitos, é yyyy-MM-dd ou yyyy/MM/dd (formato backend ou inglês)
          if (part1 > 31) {
            // Formato: yyyy-MM-dd ou yyyy/MM/dd
            return new Date(part1, part2 - 1, part3);
          }
          
          // Se part3 tem 4 dígitos, é dd/MM/yyyy ou dd-MM-yyyy (português/espanhol)
          if (part3 > 31) {
            // Formato: dd/MM/yyyy ou dd-MM-yyyy
            return new Date(part3, part2 - 1, part1);
          }
          
          // Tenta inferir pelo locale
          if (locale === 'en-US') {
            // Inglês: yyyy/MM/dd
            return new Date(part1, part2 - 1, part3);
          } else {
            // Português/Espanhol: dd/MM/yyyy
            return new Date(part3, part2 - 1, part1);
          }
        }
        
        // Fallback: tenta parse padrão
        return new Date(dateInput);
      }
      
      return null;
    };
    
    this.localFrom = parseDateForInput(this.dateFrom);
    this.localTo = parseDateForInput(this.dateTo);
    this.localSearch = this.searchValue || '';
  }

  toggleColumn(col: string) {
    if (this.localSelected.has(col)) this.localSelected.delete(col);
    else this.localSelected.add(col);
  }

  doApply() {
    const fmt = (d: any) => {
      if (!d) return null;
      let dt: Date;
      if (d instanceof Date) {
        dt = d;
      } else if (typeof d === 'string') {
        // Se for string no formato yyyy-MM-dd, parse localmente para evitar timezone issues
        const parts = d.split('-');
        if (parts.length === 3) {
          const year = parseInt(parts[0], 10);
          const month = parseInt(parts[1], 10) - 1; // month é 0-indexed
          const day = parseInt(parts[2], 10);
          dt = new Date(year, month, day);
        } else {
          dt = new Date(d);
        }
      } else {
        dt = new Date(d);
      }
      if (isNaN(dt.getTime())) return null;
      // Usa métodos locais para evitar problemas de timezone
      const yyyy = dt.getFullYear();
      const mm = String(dt.getMonth() + 1).padStart(2, '0');
      const dd = String(dt.getDate()).padStart(2, '0');
      return `${yyyy}-${mm}-${dd}`;
    };

    this.apply.emit({
      selectedColumns: Array.from(this.localSelected),
      statusFilter: this.localStatus,
      dateFrom: fmt(this.localFrom),
      dateTo: fmt(this.localTo),
      searchValue: this.localSearch || '',
    });
  }

  doReset() {
    this.localSelected = new Set(this.columns || []);
    this.localStatus = 'all';
    this.localFrom = null;
    this.localTo = null;
    this.localSearch = '';
  // notify parent immediately that filters were cleared
  this.doApply();
  }

  doClose() {
    this.close.emit();
  }
}
