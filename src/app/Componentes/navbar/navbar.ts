import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { SidevarService } from '../../../core/services/sidevar-service';

@Component({
  selector: 'app-navbar',
  imports: [],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar {
  showOthersModal: boolean = false;
  hovered: string = '';
  activeSection: string = '';

  constructor(public sidevar: SidevarService, private router: Router) { }

  goHome(event?: Event) {
    if (event) event.preventDefault();
    const current = this.router.url || '';
    if (current === '/home' || current === '/home/') return;
    this.router.navigateByUrl('/home');
  }

  toggleOthersModal() {
    this.showOthersModal = !this.showOthersModal;
  }

  navigateTo(path: string) {
    this.showOthersModal = false;
    // navigate to the route (assumes routes are configured)
    this.router.navigate([path]);
  }
}
