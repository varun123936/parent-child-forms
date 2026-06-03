import { Directive, Input, TemplateRef, ViewContainerRef, effect, inject, signal } from '@angular/core';
import { Role } from '../../core/auth/rbac.config';
import { AuthService } from '../../core/auth/auth.service';

@Directive({
  selector: '[appHasRole]',
  standalone: true
})
export class HasRoleDirective {
  private readonly auth = inject(AuthService);
  private readonly viewContainer = inject(ViewContainerRef);
  private readonly templateRef = inject(TemplateRef<any>);
  private readonly rolesSignal = signal<Role[]>([]);
  private hasView = false;

  constructor() {
    effect(() => {
      const roles = this.rolesSignal();
      const allowed = this.auth.hasRoles(roles);

      if (allowed && !this.hasView) {
        this.viewContainer.createEmbeddedView(this.templateRef);
        this.hasView = true;
      } else if (!allowed && this.hasView) {
        this.viewContainer.clear();
        this.hasView = false;
      }
    });
  }

  @Input() set appHasRole(value: Role | Role[]) {
    this.rolesSignal.set(Array.isArray(value) ? value : [value]);
  }
}
