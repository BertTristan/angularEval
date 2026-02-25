import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { Router, RouterLink } from '@angular/router';
import { SessionService } from '../../services/session';
import { NotificationService } from '../../services/notification';

@Component({
  selector: 'app-create-session',
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInput, RouterLink],
  templateUrl: './create-session.html',
  styleUrl: './create-session.css',
})
export class CreateSession {
  formBuilder = inject(FormBuilder);
  sessionService = inject(SessionService);
  notification = inject(NotificationService);
  router = inject(Router);

  formulaire = this.formBuilder.group({
    nom: ['', [Validators.required, Validators.minLength(3)]],
  });

  onSubmit() {
    if (this.formulaire.valid) {
      const nom = this.formulaire.value.nom!;
      this.sessionService.createSession(nom).subscribe({
        next: () => {
          this.notification.valid('Session créée avec succès');
          this.router.navigateByUrl('/session');
        },
        error: () => this.notification.error('Erreur lors de la création de la session'),
      });
    }
  }
}
