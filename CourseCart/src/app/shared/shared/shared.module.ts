import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { NavbarComponent } from '../navbar/navbar.component';
import { FooterComponent } from '../footer/footer.component';
import { AuthModalComponent } from '../../auth/auth-modal/auth-modal.component';

@NgModule({
  declarations: [NavbarComponent, FooterComponent, AuthModalComponent],
  imports: [CommonModule, FormsModule, RouterModule],
  exports: [NavbarComponent, FooterComponent, AuthModalComponent],
})
export class SharedModule { }