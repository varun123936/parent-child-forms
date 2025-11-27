import { Component, Input } from '@angular/core';
import { FieldTypeDefination } from '../../model/field';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-field-button',
  standalone: true,
  imports: [MatIconModule],
  templateUrl: './field-button.component.html',
  styleUrl: './field-button.component.css'
})
export class FieldButtonComponent {
   @Input() field!: FieldTypeDefination;

}
