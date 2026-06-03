import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-show-m-show-l',
  templateUrl: './show-m-show-l.component.html',
  styleUrls: ['./show-m-show-l.component.css']
})
export class ShowMShowLComponent {

  @Input() text!:string;
  @Input() wordLimit!: number;
  showMore:boolean=false;
}
