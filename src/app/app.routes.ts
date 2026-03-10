import { Routes } from '@angular/router';
import { Home } from './Componentes/home/home';
import { Contact } from './Componentes/contact/contact';
import { History } from './Componentes/history/history';
import { Plan } from './Componentes/plan/plan';
import { Services } from './Componentes/services/services';
import { Imprimir } from './Componentes/imprimir/imprimir';
import { Privacidad } from './Componentes/privacidad/privacidad';

export const routes: Routes = [
    { path: 'home', component: Home },
    { path: 'contact', component: Contact },
    { path: 'history', component: History },
    { path: 'plan', component: Plan },
    { path: 'services', component: Services },
    { path: 'imprimir', component: Imprimir },
    { path: 'privacidad', component: Privacidad },

    { path: '', redirectTo: '/home', pathMatch: 'full' },
    { path: '**', redirectTo: '/home' }
];
