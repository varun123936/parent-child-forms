import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-angular-ui',
  imports: [CommonModule,FormsModule,HttpClientModule],
  templateUrl: './angular-ui.component.html',
  styleUrl: './angular-ui.component.css'
})
export class AngularUiComponent {

userInput = '';
  response = '';

  constructor(private http: HttpClient) {}

  sendPrompt() {
    this.http.post<{ result: string }>('http://localhost:3000/api/ai', { prompt: this.userInput })
      .subscribe(res => this.response = res.result);
  }

}
