import { MatPaginatorIntl } from '@angular/material/paginator';
import { TranslateService } from '@ngx-translate/core';
import { Injectable } from '@angular/core';

@Injectable()
export class CustomMatPaginatorIntl extends MatPaginatorIntl {
  private translateService: TranslateService | null = null;

  constructor() {
    super();
  }

  setTranslateService(translateService: TranslateService) {
    this.translateService = translateService;
    this.translateService.onLangChange.subscribe(() => {
      this.getAndInitTranslations();
    });
    this.getAndInitTranslations();
  }

  getAndInitTranslations() {
    if (!this.translateService) return;

    this.translateService.get([
      'common.pagination.itemsPerPage',
      'common.pagination.nextPage',
      'common.pagination.previousPage',
      'common.pagination.firstPage',
      'common.pagination.lastPage',
      'common.pagination.of'
    ]).subscribe(translations => {
      this.itemsPerPageLabel = translations['common.pagination.itemsPerPage'] || 'Items per page:';
      this.nextPageLabel = translations['common.pagination.nextPage'] || 'Next page';
      this.previousPageLabel = translations['common.pagination.previousPage'] || 'Previous page';
      this.firstPageLabel = translations['common.pagination.firstPage'] || 'First page';
      this.lastPageLabel = translations['common.pagination.lastPage'] || 'Last page';
      this.changes.next();
    });
  }

  override getRangeLabel = (page: number, pageSize: number, length: number): string => {
    if (length === 0 || pageSize === 0) {
      const of = this.translateService 
        ? this.translateService.instant('common.pagination.of') || 'de'
        : 'de';
      return `0 ${of} 0`;
    }
    
    length = Math.max(length, 0);
    const startIndex = page * pageSize;
    const endIndex = startIndex < length
        ? Math.min(startIndex + pageSize, length)
        : startIndex + pageSize;
    
    const of = this.translateService 
      ? this.translateService.instant('common.pagination.of') || 'de'
      : 'de';
    
    return `${startIndex + 1} - ${endIndex} ${of} ${length}`;
  };
}

export function customPaginatorIntlFactory(translateService: TranslateService): CustomMatPaginatorIntl {
  const intl = new CustomMatPaginatorIntl();
  intl.setTranslateService(translateService);
  return intl;
}

