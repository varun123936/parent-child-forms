import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CanvasComponent } from './components/canvas/canvas.component';
import { PropertiesPanelComponent } from './components/properties-panel/properties-panel.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet,CanvasComponent,PropertiesPanelComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
fields = signal([
    { id: 1, type: 'input', label: 'First Name' },
    { id: 2, type: 'checkbox', label: 'Accept Terms' },
    { id: 3, type: 'button', label: 'Submit' },
  ]);

  selectedField = signal<any | null>(null);

  onSelectField(field: any) {
    // set selected field by value
    this.selectedField.set(field);
  }

  onLabelChange(newLabel: string) {
    if (!this.selectedField()) return;

    this.fields.update(list =>
      list.map(f => f.id === this.selectedField().id ? { ...f, label: newLabel } : f)
    );

    // refresh selectedField reference so UI stays in-sync
    const updated = this.fields().find(f => f.id === this.selectedField().id) ?? null;
    this.selectedField.set(updated);
  }
}
