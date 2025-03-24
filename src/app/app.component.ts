import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ThemeToggleButtonComponent } from "./shared/theme-toggle-button/theme-toggle-button.component";

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, ThemeToggleButtonComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  title = 'air-track';
}
