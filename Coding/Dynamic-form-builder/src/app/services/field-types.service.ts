import { Injectable } from '@angular/core';

interface FieldTypeDefination {
  type: string,
  label: string,
  icon: string
}

const TEXT_FIELD_DEFINITION = {
  type: 'text',
  label: 'Text Field',
  icon: 'text_fields'
};

const CHECKBOX_FIELD_DEFINITION = {
  type: 'checkbox',
  label: 'Checkbox',
  icon: 'check_box'
};

@Injectable({
  providedIn: 'root'
})
export class FieldTypesService {

  fieldTypes = new Map<string, FieldTypeDefination>([
   ['text',TEXT_FIELD_DEFINITION],
   ['checkbox',CHECKBOX_FIELD_DEFINITION]
  ])

  getAllFieldTypes():FieldTypeDefination[] {
    return Array.from(this.fieldTypes.values())
  }

  constructor() { }
}
