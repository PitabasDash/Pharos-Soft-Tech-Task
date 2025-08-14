import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { UserAuthService } from '../services/user-auth.service';

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css']
})
export class SidebarComponent {
  email: string | null = null;

  // Permission flags
  canForm = false;
  canCatForm = false;
  canMenu = false;
  canTax = false;
  canAddon = false;
  canCreateAdmin = false;

  constructor(private authService: UserAuthService, private router: Router) {}

  ngOnInit() {
    this.email = this.authService.getUserEmail();
    console.log('Email:', this.email);

    // Check permissions from localStorage
    this.canForm = this.authService.hasAnyPermission('formData');
    this.canCatForm = this.authService.hasAnyPermission('categoryForm');
    this.canMenu = this.authService.hasAnyPermission('menuList');
    this.canTax = this.authService.hasAnyPermission('taxList');
    this.canAddon = this.authService.hasAnyPermission('addonList');
    this.canCreateAdmin = this.authService.can('system', 'canCreate');
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}

