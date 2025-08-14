import { Component } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { UserAuthService } from '../../services/user-auth.service';

@Component({
  selector: 'app-create-admin',
  templateUrl: './create-admin.component.html',
  styleUrls: ['./create-admin.component.css']
})
export class CreateAdminComponent {
  adminForm: FormGroup;
  selectedModule = '';
  selectedPermissions = { read: false, add: false, update: false, delete: false };
  addedPermissions: any[] = [];
  canCreateChecked = false;

  moduleOptions = [
    { key: 'menuList', label: 'Menu List' },
    { key: 'taxList', label: 'Tax List' },
    { key: 'addonList', label: 'Addon List' },
    { key: 'categoryForm', label: 'Category Form' },
    { key: 'formData', label: 'Form Data' }
  ];

  constructor(private fb: FormBuilder, private authService: UserAuthService) {
    this.adminForm = this.fb.group({
      name: [''],
      email: [''],
      password: [''],
      role: ['admin'],
    });
  }

  getModuleLabel(key: string): string {
    const mod = this.moduleOptions.find(m => m.key === key);
    return mod ? mod.label : key;
  }

  addPermission() {
    if (!this.selectedModule) return;

    const exists = this.addedPermissions.find(p => p.module === this.selectedModule);
    if (exists) return;

    this.addedPermissions.push({
      module: this.selectedModule,
      permissions: { ...this.selectedPermissions }
    });

    this.selectedModule = '';
    this.selectedPermissions = { read: false, add: false, update: false, delete: false };
  }

  removePermission(index: number) {
    this.addedPermissions.splice(index, 1);
  }

  onSubmit() {
    const formData = this.adminForm.value;

    if (this.canCreateChecked) {
      this.addedPermissions.push({
        module: 'system',
        permissions: { canCreate: true }
      });
    }

    const payload = {
      ...formData,
      modulePermissions: this.addedPermissions
    };

    this.authService.createAdmin(payload).subscribe({
      next: () => {
        alert('Admin created!');
        this.adminForm.reset({ role: 'admin' });
        this.addedPermissions = [];
        this.canCreateChecked = false;
      },
      error: () => {
        alert('Failed to create admin');
      }
    });
  }
}
