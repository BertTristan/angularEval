import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { SessionService } from '../../services/session';
import { NotificationService } from '../../services/notification';
import { Authentification } from '../../services/authentification';

type Etat = 'question' | 'resultat' | 'classement';

@Component({
  selector: 'app-game',
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInput, RouterLink],
  templateUrl: './game.html',
  styleUrl: './game.css',
})
export class Game implements OnInit {
  route = inject(ActivatedRoute);
  sessionService = inject(SessionService);
  notification = inject(NotificationService);
  authentification = inject(Authentification);
  formBuilder = inject(FormBuilder);

  session = signal<GameSession | null>(null);
  currentIndex = signal(0);
  etat = signal<Etat>('question');
  resultat = signal<{ prixReel: number; points: number } | null>(null);

  formulaire = this.formBuilder.group({
    prix: [null as number | null, [Validators.required, Validators.min(0)]],
  });

  produitActuel = computed(() => {
    const s = this.session();
    if (!s) return null;
    const idx = this.currentIndex();
    if (idx >= s.produitsDetails.length) return null;
    return s.produitsDetails[idx];
  });

  classement = computed(() => {
    const s = this.session();
    if (!s) return [];
    return s.participants
      .map(p => ({
        utilisateur: p.utilisateur,
        points: p.reponses.reduce((total, reponse, i) => {
          const produit = s.produitsDetails[i];
          if (!produit) return total;
          return total + Math.round(Math.max(0, 100 - Math.abs(reponse - produit.prix)));
        }, 0),
      }))
      .sort((a, b) => b.points - a.points);
  });

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.sessionService.getSession(id).subscribe({
      next: (session) => {
        this.session.set(session);
        const email = this.authentification.getEmail();
        const participant = session.participants.find(p => p.utilisateur === email);
        const index = participant ? participant.reponses.length : 0;
        this.currentIndex.set(index);
        if (index >= session.produits.length) {
          this.etat.set('classement');
        }
      },
      error: () => this.notification.error('Impossible de charger la session'),
    });
  }

  onSubmit() {
    if (this.formulaire.valid) {
      const prix = Number(this.formulaire.value.prix);
      const sessionId = this.session()!.id;
      this.sessionService.soumettrePrix(sessionId, prix).subscribe({
        next: (data) => {
          this.resultat.set(data);
          this.etat.set('resultat');
        },
        error: () => this.notification.error('Erreur lors de la soumission'),
      });
    }
  }

  continuer() {
    const nextIndex = this.currentIndex() + 1;
    if (nextIndex >= this.session()!.produits.length) {
      const id = this.session()!.id;
      this.sessionService.getSession(id).subscribe({
        next: (session) => {
          this.session.set(session);
          this.currentIndex.set(nextIndex);
          this.etat.set('classement');
        },
        error: () => this.notification.error('Erreur lors du chargement'),
      });
    } else {
      this.currentIndex.set(nextIndex);
      this.formulaire.reset();
      this.resultat.set(null);
      this.etat.set('question');
    }
  }
}
