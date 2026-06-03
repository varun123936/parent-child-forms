import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-settings-page',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './settings.page.html',
  styleUrl: './settings.page.scss'
})
export class SettingsPageComponent {
  readonly toggles = [
    {
      label: 'Enable new onboarding flow',
      description: 'Gates the upgraded onboarding UI for new hires.'
    },
    {
      label: 'Require MFA for reports',
      description: 'Adds an extra step for report downloads.'
    },
    {
      label: 'Auto-approve low risk roles',
      description: 'Streamlines access approvals for low risk roles.'
    }
  ];
}
