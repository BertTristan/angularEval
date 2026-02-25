import { Routes } from '@angular/router';
import { Login } from './pages/login/login';
import { Game } from './pages/game/game';
import { Session } from './pages/session/session';
import { CreateSession } from './pages/create-session/create-session';
import { loggedGuard } from './security/logged-guard';
import { adminGuard } from './security/admin-guard';
import { guestGuard } from './security/guest-guard';

export const routes: Routes = [
    {path: 'login', component: Login, canActivate: [guestGuard]},
    {path: 'game/:id', component: Game, canActivate: [loggedGuard]},
    {path: 'session', component: Session, canActivate: [loggedGuard]},
    {path: 'create-session', component: CreateSession, canActivate: [loggedGuard, adminGuard]},
    {path: '', redirectTo: '/login', pathMatch: 'full'},
    {path: '**', redirectTo: '/login'},
];
