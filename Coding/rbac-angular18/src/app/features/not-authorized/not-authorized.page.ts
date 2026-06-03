import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-authorized-page',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './not-authorized.page.html',
  styleUrl: './not-authorized.page.scss'
})
export class NotAuthorizedPageComponent {}
