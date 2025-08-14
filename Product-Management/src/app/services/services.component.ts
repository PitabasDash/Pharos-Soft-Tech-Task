import { Component } from '@angular/core';

@Component({
  selector: 'app-services',
  standalone: false,
  templateUrl: './services.component.html',
  styleUrls: ['./services.component.css']  // ✅ fixed: styleUrl ➝ styleUrls
})
export class ServicesComponent {

}
