import { Component, inject } from '@angular/core';
import { FieldSettingsComponent } from '../field-settings/field-settings.component';
import { FieldTypesService } from '../../services/field-types.service';
import { FieldButtonComponent } from './field-button/field-button.component';

@Component({
  selector: 'app-form-elements-menu',
  standalone: true,
  imports: [FieldButtonComponent],
  templateUrl: './form-elements-menu.component.html',
  styleUrl: './form-elements-menu.component.css'
})
export class FormElementsMenuComponent {

  fieldTypesService = inject(FieldTypesService)

  fieldTypes = this.fieldTypesService.getAllFieldTypes();


}
