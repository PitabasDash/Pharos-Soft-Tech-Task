import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common'; 

import { LoginComponent } from './login/login.component';
import { ProductpageComponent } from './productpage/productpage.component';
import { SidebarComponent } from './sidebar/sidebar.component';
import { HomeComponent } from './sidebar/home/home.component';
import { ServicesComponent } from './services/services.component';
import { FormComponent } from './sidebar/form/form.component';
import { CategoryManageComponent } from './category-manage/category-manage.component';
import { CATFormComponent } from './sidebar/catform/catform.component';
import { TaxListComponent } from './sidebar/tax-list/tax-list.component';
import { AddonListComponent } from './sidebar/addon-list/addon-list.component';
import { DashboardComponent } from './sidebar/dashboard/dashboard.component';
import { RegisterFormComponent } from './register-form/register-form.component';
import { CreateAdminComponent } from './sidebar/create-admin/create-admin.component';

@NgModule({
  declarations: [
    AppComponent,
    SidebarComponent,
    HomeComponent,
    ServicesComponent,
    FormComponent,
    CategoryManageComponent,
    TaxListComponent,
    AddonListComponent,
    DashboardComponent,
    RegisterFormComponent,
    CreateAdminComponent,
   
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    ReactiveFormsModule,
    FormsModule,
    CommonModule,
    RouterModule,
    LoginComponent,        // Standalone component
    ProductpageComponent,  // Standalone component
    CATFormComponent,      
  ],
  providers: [
    provideHttpClient(withInterceptorsFromDi()),
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
