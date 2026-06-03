import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { BasicComponent } from './basic/basic.component';
import { AngularUiComponent } from './angular-ui/angular-ui.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet,BasicComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'signals-basic';
}
