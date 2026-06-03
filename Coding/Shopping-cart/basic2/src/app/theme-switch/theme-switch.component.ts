import { Component, Renderer2 } from '@angular/core';
import { ThemeSwitchService } from '../services/theme-switch.service';

@Component({
  selector: 'app-theme-switch',
  templateUrl: './theme-switch.component.html',
  styleUrls: ['./theme-switch.component.css']
})
export class ThemeSwitchComponent {


  constructor(private themeService: ThemeSwitchService) {}
isDark = false;
  toggleTheme(event: Event) {
    this.isDark = (event.target as HTMLInputElement).checked;
    const theme = this.isDark ? 'dark-theme' : '';
    this.themeService.setTheme(theme);
  }


}
