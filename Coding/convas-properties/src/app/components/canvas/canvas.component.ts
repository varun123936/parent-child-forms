import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-canvas',
  standalone: true,
  imports: [CommonModule,FormsModule],
  templateUrl: './canvas.component.html',
  styleUrl: './canvas.component.css'
})
export class CanvasComponent {
@Input() fields: any[] = [];
  @Output() selectField = new EventEmitter<any>();

  selectedId: number | null = null;

  onClick(field: any) {
    this.selectedId = field.id;
    this.selectField.emit(field);
  }

  trackById(index: number, item: any) {
    return item.id;
  }
}
