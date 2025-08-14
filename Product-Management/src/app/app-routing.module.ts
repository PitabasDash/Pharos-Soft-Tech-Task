import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './login/login.component';
import { RegisterFormComponent } from './register-form/register-form.component'; 
import { ProductpageComponent } from './productpage/productpage.component';
import { SidebarComponent } from './sidebar/sidebar.component';
import { HomeComponent } from './sidebar/home/home.component'; // Import HomeComponent
import { FormComponent } from './sidebar/form/form.component'; // Import FormComponent
import { CategoryManageComponent } from './category-manage/category-manage.component'; 
import { CATFormComponent } from './sidebar/catform/catform.component';
import { TaxListComponent } from './sidebar/tax-list/tax-list.component';
import { AddonListComponent } from './sidebar/addon-list/addon-list.component';
import { DashboardComponent } from './sidebar/dashboard/dashboard.component';
import { CreateAdminComponent } from './sidebar/create-admin/create-admin.component';


const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterFormComponent },
  { path: 'productpage', component: ProductpageComponent },
  { path: 'productpage/:id', component: ProductpageComponent },
  { path: 'category-manage', component: CategoryManageComponent }, 
  { path: 'category-manage/:id', component: CategoryManageComponent }, 
  {
    path: 'sidebar',
    component: SidebarComponent,
    children: [
      { path: 'menu', component: HomeComponent }, 
      { path: 'form', component: FormComponent },
      { path: 'cat-form', component: CATFormComponent },
      { path: 'tax-list', component: TaxListComponent },
      { path: 'addon-list', component: AddonListComponent }, 
      { path: 'dashboard', component: DashboardComponent },
      { path: 'create-admin', component: CreateAdminComponent }
    ]
  },
  { path: '', redirectTo: '/login', pathMatch: 'full' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }

// import { NgModule } from '@angular/core';
// import { RouterModule, Routes } from '@angular/router';
// import { LoginComponent } from './login/login.component';
// import { RegisterFormComponent } from './register-form/register-form.component'; 
// import { ProductpageComponent } from './productpage/productpage.component';
// import { SidebarComponent } from './sidebar/sidebar.component';
// import { HomeComponent } from './sidebar/home/home.component';
// import { FormComponent } from './sidebar/form/form.component';
// import { CategoryManageComponent } from './category-manage/category-manage.component'; 
// import { CATFormComponent } from './sidebar/catform/catform.component';
// import { TaxListComponent } from './sidebar/tax-list/tax-list.component';
// import { AddonListComponent } from './sidebar/addon-list/addon-list.component';
// import { DashboardComponent } from './sidebar/dashboard/dashboard.component';
// import { CreateAdminComponent } from './sidebar/create-admin/create-admin.component';
// import { PermissionGuard } from './guards/permission.guard';  

// const routes: Routes = [
//   { path: 'login', component: LoginComponent },
//   { path: 'register', component: RegisterFormComponent },
//   { path: 'productpage', component: ProductpageComponent },
//   { path: 'productpage/:id', component: ProductpageComponent },
//   { path: 'category-manage', component: CategoryManageComponent }, 
//   { path: 'category-manage/:id', component: CategoryManageComponent }, 
//   {
//     path: 'sidebar',
//     component: SidebarComponent,
//     children: [
//       { path: 'menu', component: HomeComponent, canActivate: [PermissionGuard] }, 
//       { path: 'form', component: FormComponent, canActivate: [PermissionGuard] },
//       { path: 'cat-form', component: CATFormComponent, canActivate: [PermissionGuard] },
//       { path: 'tax-list', component: TaxListComponent, canActivate: [PermissionGuard] },
//       { path: 'addon-list', component: AddonListComponent, canActivate: [PermissionGuard] }, 
//       { path: 'dashboard', component: DashboardComponent, canActivate: [PermissionGuard] },
//       { path: 'create-admin', component: CreateAdminComponent, canActivate: [PermissionGuard] }
//     ]
//   },
//   { path: '', redirectTo: '/login', pathMatch: 'full' }
// ];

// @NgModule({
//   imports: [RouterModule.forRoot(routes)],
//   exports: [RouterModule]
// })
// export class AppRoutingModule { }
