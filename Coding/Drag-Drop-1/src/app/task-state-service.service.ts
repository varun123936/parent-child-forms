import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class TaskStateServiceService {

private todoSubject = new BehaviorSubject<string[]>(['Task 1', 'Task 2', 'Task 3']);
  private doneSubject = new BehaviorSubject<string[]>(['Task 4']);

  todo$ = this.todoSubject.asObservable();
  done$ = this.doneSubject.asObservable();

  updateTodo(list: string[]) {
    this.todoSubject.next([...list]);  // <-- copy important
  }

  updateDone(list: string[]) {
    this.doneSubject.next([...list]);
  }
}
