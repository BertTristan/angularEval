import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { environment } from '../../environments/environment';
import { tap } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class Authentification {

  readonly logged = signal(localStorage.getItem('jwt') !== null);

  isAdmin(): boolean {
    if (!this.logged()) return false;
    const jwt = localStorage.getItem('jwt');
    if (!jwt) return false;
    try {
      const payload = JSON.parse(atob(jwt.split('.')[1]));
      return payload.admin === true;
    } catch {
      return false;
    }
  }

  httpClient = inject(HttpClient);

  login(utilisateur: Utilisateur) {
    return this.httpClient
      .post<{jwt: string}>(
        environment.urlServeur + '/connexion',
        utilisateur)
      .pipe(tap(resultat => {
        localStorage.setItem('jwt', resultat.jwt);
        this.logged.set(true);
      }));
  }

  getEmail(): string {
    const jwt = localStorage.getItem('jwt');
    if (!jwt) return '';
    try {
      const payload = JSON.parse(atob(jwt.split('.')[1]));
      return payload.sub ?? '';
    } catch {
      return '';
    }
  }

  logout() {
    localStorage.removeItem('jwt');
    this.logged.set(false);
  }

}
