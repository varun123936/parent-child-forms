import { Component } from '@angular/core';
import { FormStateService } from '../../form-state.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-properties-panel',
  standalone: true,
  imports: [FormsModule,CommonModule],
  templateUrl: './properties-panel.component.html',
  styleUrl: './properties-panel.component.css'
})
export class PropertiesPanelComponent {
constructor(public state: FormStateService) {}
}
