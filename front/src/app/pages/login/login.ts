import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { NotificationService } from '../../services/notification';
import { Authentification } from '../../services/authentification';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInput],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  formBuilder = inject(FormBuilder);
  authentification = inject(Authentification)
  notification = inject(NotificationService);
  router = inject(Router);
  
  formulaire = this.formBuilder.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  })

  onSubmit(){
    if (this.formulaire.valid){
      const utilisateur: Utilisateur = this.formulaire.value as Utilisateur;

      this.authentification.login(utilisateur).subscribe({
        next: () => {
          this.notification.valid('Bienvenue ' + utilisateur.email);
          this.router.navigateByUrl('/session');
        },
        error: () => this.notification.error('Mauvais email ou mot de passe'),
      });
    }
  }
}
