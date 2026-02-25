import { Component, inject, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { SessionService } from '../../services/session';
import { NotificationService } from '../../services/notification';
import { RouterLink } from '@angular/router';
import { Authentification } from '../../services/authentification';

@Component({
  selector: 'app-session',
  imports: [RouterLink],
  templateUrl: './session.html',
  styleUrl: './session.css',
})
export class Session implements OnInit {
  sessionService = inject(SessionService);
  router = inject(Router);
  notificationService = inject(NotificationService);
  authentification = inject(Authentification);

  sessions = signal<GameSession[]>([]);

  ngOnInit() {
    this.sessionService.getSessions().subscribe({
      next: (data) => this.sessions.set(data),
      error: () => this.notificationService.error('Impossible de charger les sessions'),
    });
  }

  aTermine(session: GameSession): boolean {
    const email = this.authentification.getEmail();
    const participant = session.participants.find(p => p.utilisateur === email);
    if (!participant) return false;
    return participant.reponses.length >= session.produits.length;
  }

  rejoindre(id: number) {
    this.router.navigate(['/game', id]);
  }
}
