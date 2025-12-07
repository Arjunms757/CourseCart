import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-footer',
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.css'],
})
export class FooterComponent {
  currentYear = new Date().getFullYear();

  showAuthModal = false;

  constructor(public router: Router) { }

  navigateWithAuth(path: string) {
    const token = localStorage.getItem('Tokeniser');
    if (token) {
      this.router.navigate([path]);
    } else {
      this.openLoginModal();
    }
  }

  openLoginModal() {
    this.showAuthModal = true;
  }

  closeLoginModal() {
    this.showAuthModal = false;
  }
}
