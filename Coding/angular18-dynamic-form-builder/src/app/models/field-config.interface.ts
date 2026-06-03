export interface FieldConfig {
  type: 'text' | 'checkbox' | 'textarea' | 'select' | 'radio';
  name: string;
  label: string;
  options?: { label: string; value: string }[];
  required?: boolean;
}
