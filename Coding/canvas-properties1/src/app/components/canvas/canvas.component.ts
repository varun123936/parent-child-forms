import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FormStateService } from '../../form-state.service';

@Component({
  selector: 'app-canvas',
  standalone: true,
  imports: [CommonModule,FormsModule],
  templateUrl: './canvas.component.html',
  styleUrl: './canvas.component.css'
})
export class CanvasComponent {

  fields=''

  constructor(public state: FormStateService) {}
}
