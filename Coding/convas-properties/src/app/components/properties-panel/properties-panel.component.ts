import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output, SimpleChanges } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-properties-panel',
  standalone: true,
  imports: [FormsModule,CommonModule],
  templateUrl: './properties-panel.component.html',
  styleUrl: './properties-panel.component.css'
})
export class PropertiesPanelComponent {
@Input() selectedField: any | null = null;
  @Output() labelChange = new EventEmitter<string>();

  tempLabel = '';

  ngOnChanges(changes: SimpleChanges) {
    if (changes['selectedField']) {
      this.tempLabel = this.selectedField?.label ?? '';
    }
  }

  onLabelInput(val: any) {
    this.labelChange.emit(val);
  }
}
