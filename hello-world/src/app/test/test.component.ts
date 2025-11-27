import { Component, OnInit } from '@angular/core';

@Component({
  selector: '{{app-test}}',
  template: `
  <h2>
   Welcome {{name}}
  </h2>
  <input type="text" value="vishwas">
  


  `,
  styleUrls: ['./test.component.scss']
})
export class TestComponent implements OnInit {

  public name="codevolution"
  public siteUrl=window.location.href;

  constructor() { }

  ngOnInit(): void {
  }

  greetUser(){
    return "Hello "+this.name;
  }

}
