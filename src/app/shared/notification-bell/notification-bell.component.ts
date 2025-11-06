import {
  Component,
  OnInit,
  OnDestroy,
  HostListener,
  ElementRef,
  ViewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatMenuModule } from '@angular/material/menu';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { interval, Subscription } from 'rxjs';
import { NotificationService } from '../../core/services/notification.service';
import { TranslateModule } from '@ngx-translate/core';
import { DateFormatterService } from '../../core/services/date-formatter.service';

@Component({
  selector: 'app-notification-bell',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatMenuModule,
    TranslateModule
  ],
  templateUrl: './notification-bell.component.html',
  styleUrls: ['./notification-bell.component.scss'],
})
export class NotificationBellComponent implements OnInit, OnDestroy {
  notifications: any[] = [];
  unreadCount: number = 0;
  loading = false;
  showDropdown = false;
  page = 0;
  size = 10;
  last = false;
  pollingSub?: Subscription;
  loadingMore = false;
  markingAll = false;

  @ViewChild('dropdown') dropdownRef!: ElementRef;

  constructor(
    private notificationService: NotificationService,
    private sanitizer: DomSanitizer,
    private el: ElementRef,
    private dateFormatter: DateFormatterService
  ) {}

  get isMobile(): boolean {
    return window.innerWidth < 640;
  }

  ngOnInit() {
    this.fetchUnreadCount();
    this.pollingSub = interval(30000).subscribe(() => this.fetchUnreadCount());
  }

  ngOnDestroy() {
    this.pollingSub?.unsubscribe();
  }

  fetchUnreadCount() {
    this.notificationService.getUnreadCount().subscribe((res) => {
      this.unreadCount = res;
    });
  }

  openDropdown() {
    this.showDropdown = true;
    this.page = 0;
    this.notifications = [];
    this.last = false;
    this.fetchNotifications();
  }

  closeDropdown() {
    this.showDropdown = false;
  }

  fetchNotifications() {
    this.loading = true;
    this.notificationService
      .getNotifications(this.page, this.size)
      .subscribe((res) => {
        this.notifications = [...this.notifications, ...res.content];
        this.last = res.last;
        this.loading = false;
      });
  }

  loadMore() {
    if (this.last) return;
    this.page += 1;
    this.loadingMore = true;
    this.notificationService
      .getNotifications(this.page, this.size)
      .subscribe((res) => {
        this.notifications = [...this.notifications, ...res.content];
        this.last = res.last;
        this.loadingMore = false;
      });
  }

  markAsRead(notification: any) {
    if (notification.status === 'READ') return;
    this.notificationService.markAsRead(notification.id).subscribe(() => {
      notification.status = 'READ';
      this.unreadCount = Math.max(0, this.unreadCount - 1);
    });
  }

  markAllAsRead() {
    const unread = this.notifications.filter((n) => n.status === 'ACTIVE');
    if (!unread.length) return;
    this.markingAll = true;
    Promise.all(
      unread.map((n) => this.notificationService.markAsRead(n.id).toPromise())
    ).then(() => {
      unread.forEach((n) => (n.status = 'READ'));
      this.fetchUnreadCount();
      this.markingAll = false;
    });
  }

  getNotificationBody(body: string): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(body);
  }

  formatDateTime(date: Date | string | null | undefined): string {
    return this.dateFormatter.formatDateTime(date);
  }

  @HostListener('document:click', ['$event'])
  onClickOutside(event: MouseEvent) {
    if (this.showDropdown && !this.el.nativeElement.contains(event.target)) {
      this.closeDropdown();
    }
  }

  @HostListener('document:keydown.escape')
  onEsc() {
    if (this.showDropdown) this.closeDropdown();
  }
}
