import { Component } from '@angular/core';
import { SideNavComponent } from '../side-nav/side-nav.component';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-default-private-layout',
  imports: [RouterModule, SideNavComponent],
  templateUrl: './default-private-layout.component.html',
  styleUrl: './default-private-layout.component.scss'
})
export class DefaultPrivateLayoutComponent {

}
