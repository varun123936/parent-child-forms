import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-basic',
  imports: [CommonModule,FormsModule],
  templateUrl: './basic.component.html',
  styleUrl: './basic.component.css'
})
export class BasicComponent {

  courseName = signal('Angular');
  courseDuration = signal<string>('2 Months');
  cityList = signal<string[]>(['Mumbai', 'Nagpur', 'Pune']);
  stateList = signal<string[]>(['MH', 'MP', 'Punjab', 'Goa']);
  studentObj = signal<any>({ name: 'ABC', city: 'Pune' });
  cityName: string = '';

  constructor() {
    const course_name = this.courseName();
    debugger; // Used for debugging in browser dev tools
  }

  
changeCourseName() {
    this.courseName.set('React JS Tutorial');
  }

  changeArray() {
    this.cityList.set(['Thane', 'Panji', 'Solapur']);
  }

  addCity() {
    this.cityList.update(oldCityList => [...oldCityList, this.cityName]);
  }

}
