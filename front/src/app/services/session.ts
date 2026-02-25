import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class SessionService {
  httpClient = inject(HttpClient);

  getSessions() {
    return this.httpClient.get<GameSession[]>(environment.urlServeur + '/sessions');
  }

  getSession(id: number) {
    return this.httpClient.get<GameSession>(environment.urlServeur + '/sessions/' + id);
  }

  soumettrePrix(sessionId: number, prix: number) {
    return this.httpClient.post<{ prixReel: number; points: number }>(
      environment.urlServeur + '/sessions/' + sessionId + '/reponses',
      { prix }
    );
  }

  createSession(nom: string) {
    return this.httpClient.post<GameSession>(environment.urlServeur + '/sessions', { nom });
  }
}
