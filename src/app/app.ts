import { Component, signal } from '@angular/core';
import { Router, RouterOutlet, NavigationEnd } from '@angular/router';
import { Footer } from './Componentes/footer/footer';
import { Navbar } from './Componentes/navbar/navbar';
import { Sidevar } from '../Shared/sidevar/sidevar';


@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Navbar, Footer, Sidevar],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('Oficial-Page');
}
