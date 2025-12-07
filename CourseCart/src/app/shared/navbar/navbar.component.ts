import { Component } from '@angular/core';
import { ServerService } from '../../server.service';
import Swal from 'sweetalert2';
import { Router } from '@angular/router';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css'],
})
export class NavbarComponent {
  showAuthModal = false;
  showDropdown = false;

  // user: any = null;
  cartCount = 0;
  username: any;
  blnUser: boolean = false;

  constructor(private serverService: ServerService, public router: Router) { }

  ngOnInit() {
    // 1. Check User State
    this.username = localStorage.getItem('name');
    this.blnUser = !!this.username;

    // 2. Subscribe to Cart Updates
    this.serverService.cartItems$.subscribe(items => {
      this.cartCount = items.length;
    });

    // 3. Initial Fetch if User is Logged In
    if (this.blnUser) {
      this.serverService.fetchCartUpdates();
    }
  }

  // Open login/register modal
  openLoginModal() {
    this.showAuthModal = true;
  }

  closeLoginModal() {
    this.showAuthModal = false;
  }


  navigateWithAuth(path: string) {
    const token = localStorage.getItem('Tokeniser');
    if (token) {
      this.router.navigate([path]);
    } else {
      this.openLoginModal();
    }
  }

  // getCartData() removed - using reactive service now

  toggleDropdown() {
    this.showDropdown = !this.showDropdown;
  }

  logout() {
    // 1. Clear user from service
    this.serverService.logout();

    // 2. Clear local storage data
    localStorage.removeItem('Tokeniser');
    localStorage.removeItem('name');

    // 3. Reset UI state
    this.username = null;
    this.blnUser = false;
    this.showDropdown = false;
    this.cartCount = 0;

    // 4. SweetAlert message
    // Swal.fire({
    //   icon: 'success',
    //   text: 'Log out successfully',
    //   timer: 1500,
    //   showConfirmButton: false,
    // });

    this.router.navigate(['/']);
  }
}
