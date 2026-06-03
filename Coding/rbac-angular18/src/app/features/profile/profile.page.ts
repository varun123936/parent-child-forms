import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';

import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-profile-page',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './profile.page.html',
  styleUrl: './profile.page.scss'
})
export class ProfilePageComponent {
  private readonly auth = inject(AuthService);

  readonly user = this.auth.user;
  readonly initials = computed(() => {
    const name = this.user()?.fullName ?? '';
    const parts = name.split(' ').filter(Boolean);
    return parts.map((part) => part[0]?.toUpperCase()).slice(0, 2).join('') || 'RB';
  });
}
