import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CdkDragDrop, DragDropModule, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { CommonModule } from '@angular/common';
import { TaskStateServiceService } from './task-state-service.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet,DragDropModule,CommonModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'Drag-Drop-1';

  // todo = ['Task 1', 'Task 2', 'Task 3'];
  // done = ['Task 4'];
  constructor(private state: TaskStateServiceService) {}

todo: string[] = [];
done: string[] = [];

ngOnInit() {
  this.state.todo$.subscribe(t => this.todo = t);
  this.state.done$.subscribe(d => this.done = d);
}

  drop(event: CdkDragDrop<string[]>) {
    if (event.previousContainer === event.container) {
      // Reorder inside the same list
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    } else {
      // Move between lists
      transferArrayItem(
        event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex
      );
    }

    // ❗ Update the state after drop
  this.state.updateTodo(this.todo);
  this.state.updateDone(this.done);
  }

}

