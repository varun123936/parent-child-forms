import { Directive, Input, TemplateRef, ViewContainerRef, effect, inject, signal } from '@angular/core';
import { Permission } from '../../core/auth/rbac.config';
import { AuthService } from '../../core/auth/auth.service';

type MatchMode = 'any' | 'all';

@Directive({
  selector: '[appHasPermission]',
  standalone: true
})
export class HasPermissionDirective {
  private readonly auth = inject(AuthService);
  private readonly viewContainer = inject(ViewContainerRef);
  private readonly templateRef = inject(TemplateRef<any>);
  private readonly permissionsSignal = signal<Permission[]>([]);
  private readonly matchSignal = signal<MatchMode>('any');
  private hasView = false;

  constructor() {
    effect(() => {
      const permissions = this.permissionsSignal();
      const match = this.matchSignal();
      const allowed = this.auth.hasPermissions(permissions, match);

      if (allowed && !this.hasView) {
        this.viewContainer.createEmbeddedView(this.templateRef);
        this.hasView = true;
      } else if (!allowed && this.hasView) {
        this.viewContainer.clear();
        this.hasView = false;
      }
    });
  }

  @Input() set appHasPermission(value: Permission | Permission[]) {
    this.permissionsSignal.set(Array.isArray(value) ? value : [value]);
  }

  @Input() set appHasPermissionMatch(value: MatchMode) {
    if (value) {
      this.matchSignal.set(value);
    }
  }
}
