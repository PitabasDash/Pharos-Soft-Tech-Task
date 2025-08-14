import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  standalone: false,
  styleUrls: ['./app.component.css']  // ✅ Fixed here
})
export class AppComponent {
  title = 'Product-Management';
}
