import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { FormElementsMenuComponent } from './components/form-elements-menu/form-elements-menu.component';
import { FieldSettingsComponent } from './components/field-settings/field-settings.component';
import { MainCanvasComponent } from './components/main-canvas/main-canvas.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FormElementsMenuComponent,FieldSettingsComponent,MainCanvasComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'Dynamic-form-builder';
}
