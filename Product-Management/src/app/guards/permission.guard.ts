import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, Router } from '@angular/router';
import { UserAuthService } from '../services/user-auth.service';

@Injectable({
  providedIn: 'root'
})
export class PermissionGuard implements CanActivate {

  constructor(private authService: UserAuthService, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {
    const routePath = route.routeConfig?.path || '';
    const moduleKey = this.getModuleFromRoute(routePath);

    // If no specific module is mapped, deny by default (or change logic)
    if (!moduleKey) {
      alert(`Access denied: Unknown module for route "${routePath}"`);
      this.router.navigate(['/unauthorized']); // Use a better route if available
      return false;
    }

    if (this.authService.hasAnyPermission(moduleKey)) {
      return true;
    }

    alert(`Access Denied: You don’t have permission to access "${moduleKey}"`);
    this.router.navigate(['/unauthorized']);
    return false;
  }

  private getModuleFromRoute(path: string): string {
    // Match known module routes
    if (path.includes('tax-list')) return 'taxList';
    if (path.includes('addon-list')) return 'addonList';
    if (path.includes('cat-form')) return 'categoryForm';
    if (path.includes('form')) return 'formData';
    if (path.includes('menu')) return 'menuList';
    if (path.includes('create-admin')) return 'system'; // use 'system' for create-admin
    return '';
  }
}
