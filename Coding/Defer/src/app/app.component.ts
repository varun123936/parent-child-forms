import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Comp5Component } from './comp5/comp5.component';
import { Comp1Component } from './comp1/comp1.component';
import { Comp2Component } from './comp2/comp2.component';
import { Comp3Component } from './comp3/comp3.component';
import { Comp4Component } from './comp4/comp4.component';
import { PlaceholderComponent } from './placeholder/placeholder.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet,Comp5Component,Comp1Component,Comp2Component,Comp3Component,Comp4Component,PlaceholderComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'Defer';
  isVisible=false
  show(){
       this.isVisible=true
  }
}
