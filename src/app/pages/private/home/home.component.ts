import { Component } from '@angular/core';
import { SideNavComponent } from '../../../components/side-nav/side-nav.component';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-home',
  imports: [CommonModule, SideNavComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent {
  username: string = '';
  public isExpanded = false;

  ngOnInit() {
    this.username = sessionStorage.getItem('username') || 'Usuário';
  }

  public toggleMenu() {
    this.isExpanded = !this.isExpanded;
  }
}
