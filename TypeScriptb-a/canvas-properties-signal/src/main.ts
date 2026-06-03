import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { AppComponent } from './app/app.component';

// Signals are used within the app; bootstrap remains standard.
bootstrapApplication(AppComponent, appConfig)
  .catch((err) => console.error(err));
