
// import { Injectable } from '@angular/core';
// import { HttpClient } from '@angular/common/http';
// import { BehaviorSubject, Observable, tap } from 'rxjs';

// @Injectable({
//   providedIn: 'root'
// })
// export class UserAuthService {
//   private authUrl = 'http://localhost:5000/api/auth';     // for login
//   private usersUrl = 'http://localhost:5000/api/users';   // for register
//   private tokenKey = 'auth_token';
//   private emailKey = 'user_email';

//   private isBrowser = typeof window !== 'undefined' && typeof localStorage !== 'undefined';

//   private isLoggedInSubject = new BehaviorSubject<boolean>(this.isBrowser && this.hasToken());
//   isLoggedIn$ = this.isLoggedInSubject.asObservable();

//   constructor(private http: HttpClient) {}

//   //  Register new user
//   register(userData: any): Observable<any> {
//     return this.http.post(`${this.usersUrl}/register`, userData);
//   }

//   //  Login and store token + email
//  login(credentials: any): Observable<any> {
//   return this.http.post(`${this.authUrl}/login`, credentials).pipe(
//     tap((res: any) => {
//       if (res.token) {
//         this.setToken(res.token);

//         //  Save email
//         if (res.user?.email) {
//           localStorage.setItem(this.emailKey, res.user.email);
//         }

//         // Save permissions
//         if (res.user?.permissions) {
//           localStorage.setItem('permissions', JSON.stringify(res.user.permissions));
//           console.log(' Permissions saved to localStorage:', res.user.permissions);
//         } else {
//           console.warn(' No permissions found in response.');
//         }

//         this.isLoggedInSubject.next(true);
//       }
//     })
//   );
// }


//   //  Create admin with auth token
//   createAdmin(adminData: any): Observable<any> {
//     const token = this.getToken();
//     return this.http.post(
//       `${this.authUrl}/create`,
//       adminData,
//       {
//         headers: {
//           Authorization: `Bearer ${token}`
//         }
//       }
//     );
//   }

//   //  Get saved email
//   getUserEmail(): string | null {
//     return this.isBrowser ? localStorage.getItem(this.emailKey) : null;
//   }

//   //  Logout: remove token + email
//  logout(): void {
//   this.clearToken();
//   if (this.isBrowser) {
//     localStorage.removeItem(this.emailKey);
//     localStorage.removeItem('permissions'); //  clear permissions on logout
//   }
//   this.isLoggedInSubject.next(false);
// }


//   //  Store token in localStorage
//   private setToken(token: string): void {
//     if (this.isBrowser) {
//       localStorage.setItem(this.tokenKey, token);
//     }
//   }

//   // Get token
//   getToken(): string | null {
//     return this.isBrowser ? localStorage.getItem(this.tokenKey) : null;
//   }

//   //  Clear token
//   private clearToken(): void {
//     if (this.isBrowser) {
//       localStorage.removeItem(this.tokenKey);
//     }
//   }

//   // Check token presence
//   private hasToken(): boolean {
//     return this.isBrowser && !!localStorage.getItem(this.tokenKey);
//   }
  
//  hasAnyPermission(module: string): boolean {
//   const permissions = JSON.parse(localStorage.getItem('permissions') || '{}');
//   const modulePerms = permissions[module];
//   if (!modulePerms) return false;

//   return Object.values(modulePerms).some((v: any) => v === true);
// }


// }

import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class UserAuthService {
  private authUrl = 'http://localhost:5000/api/auth';
    private usersUrl = 'http://localhost:5000/api/users';   // for register

  private tokenKey = 'auth_token';
  private emailKey = 'user_email';
  private permissionKey = 'permissions';

  private isBrowser = typeof window !== 'undefined' && typeof localStorage !== 'undefined';
  private isLoggedInSubject = new BehaviorSubject<boolean>(this.isBrowser && this.hasToken());
  isLoggedIn$ = this.isLoggedInSubject.asObservable();

  constructor(private http: HttpClient) {}

  register(userData: any): Observable<any> {
    return this.http.post(`${this.usersUrl}/register`, userData);
  }

  //  Login: stores token, email, and permissions
  login(credentials: any): Observable<any> {
    return this.http.post(`${this.authUrl}/login`, credentials).pipe(
      tap((res: any) => {
        if (res.token) {
          this.setToken(res.token);

          if (res.user?.email) {
            localStorage.setItem(this.emailKey, res.user.email);
            console.log('📧 Email saved:', res.user.email);
          }

          if (res.user?.permissions) {
            localStorage.setItem(this.permissionKey, JSON.stringify(res.user.permissions));
            console.log('🛡️ Permissions saved:', res.user.permissions);
          }

          this.isLoggedInSubject.next(true);
        } else {
          console.warn('❌ Token missing from login response');
        }
      })
    );
  }

  //  Create admin user with token (authorized action)
  createAdmin(adminData: any): Observable<any> {
    const token = this.getToken();
    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    return this.http.post(`${this.authUrl}/create`, adminData, { headers });
  }

  //  Logout
  logout(): void {
    this.clearToken();
    if (this.isBrowser) {
      localStorage.removeItem(this.emailKey);
      localStorage.removeItem(this.permissionKey);
    }
    this.isLoggedInSubject.next(false);
  }

  //  Token utilities
  private setToken(token: string): void {
    if (this.isBrowser) {
      localStorage.setItem(this.tokenKey, token);
      console.log(`🔐 Token saved under '${this.tokenKey}':`, token);
    }
  }

  getToken(): string | null {
    return this.isBrowser ? localStorage.getItem(this.tokenKey) : null;
  }

  private clearToken(): void {
    if (this.isBrowser) {
      localStorage.removeItem(this.tokenKey);
    }
  }

  private hasToken(): boolean {
    return this.isBrowser && !!localStorage.getItem(this.tokenKey);
  }

  //  Email getter
  getUserEmail(): string | null {
    return this.isBrowser ? localStorage.getItem(this.emailKey) : null;
  }

  //  Check if user has any permission on a module
  hasAnyPermission(module: string): boolean {
    const permissions = this.getPermissions();
    const modulePerms = permissions[module];
    return modulePerms ? Object.values(modulePerms).some((val: any) => val === true) : false;
  }

  //  Check specific action permission
  can(module: string, action: string): boolean {
    const permissions = this.getPermissions();
    return !!permissions[module]?.[action];
  }

  //  Helper to safely parse permissions
  private getPermissions(): Record<string, any> {
    try {
      const stored = localStorage.getItem(this.permissionKey);
      return stored ? JSON.parse(stored) : {};
    } catch (err) {
      console.error('❌ Failed to parse permissions from localStorage:', err);
      return {};
    }
  }
}
