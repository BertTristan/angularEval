import { Component, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { Authentification } from './services/authentification';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  authentification = inject(Authentification);
  router = inject(Router);

  logout() {
    this.authentification.logout();
    this.router.navigateByUrl('/login');
  }
}
