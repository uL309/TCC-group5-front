import { Component } from '@angular/core';
import { SideNavComponent } from '../side-nav/side-nav.component';
import { RouterModule } from '@angular/router';
import { HeaderComponent } from '../header/header.component';

@Component({
  selector: 'app-default-private-layout',
  imports: [RouterModule, HeaderComponent, SideNavComponent],
  templateUrl: './default-private-layout.component.html',
  styleUrl: './default-private-layout.component.scss'
})
export class DefaultPrivateLayoutComponent {
  sideNavExpanded = false;
}
