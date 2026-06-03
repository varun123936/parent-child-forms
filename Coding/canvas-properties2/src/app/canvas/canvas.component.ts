import { Component } from '@angular/core';
import { FormStateService } from '../state/form-state.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-canvas',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './canvas.component.html',
  styleUrl: './canvas.component.css'
})
export class CanvasComponent {
constructor(public state: FormStateService) {}
}
