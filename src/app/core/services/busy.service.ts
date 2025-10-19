import { Injectable } from '@angular/core';
import { NgxSpinnerService } from 'ngx-spinner';

@Injectable({
  providedIn: 'root',
})
export class BusyService {
  busyRequestCount = 0;

  constructor(private spinnerService: NgxSpinnerService) {}

  busy() {
    // Only show spinner when the first request starts. This avoids
    // repeatedly calling show() for concurrent requests and reduces flicker.
    this.busyRequestCount++;
    if (this.busyRequestCount === 1) {
      this.spinnerService.show(undefined, {
        type: 'ball-beat',
        bdColor: 'rgba(0, 0, 0, 0.8)',
        color: '#fff',
        size: 'default',
      });
    }
  }

  idle() {
    this.busyRequestCount--;
    if (this.busyRequestCount <= 0) {
      this.busyRequestCount = 0;
      this.spinnerService.hide();
    }
  }
}
