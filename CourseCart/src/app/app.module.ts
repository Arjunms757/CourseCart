import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
// import { NavbarComponent } from './shared/navbar/navbar.component';
// import { FooterComponent } from './shared/footer/footer.component';
// import { AuthModalComponent } from './auth/auth-modal/auth-modal.component';
// import { FormsModule } from '@angular/forms';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { SharedModule } from './shared/shared/shared.module';

// import { NgxSpinnerModule } from 'ngx-spinner';

@NgModule({
  declarations: [
    AppComponent,
    // NavbarComponent,
    // FooterComponent,
    // AuthModalComponent,
  ],
  imports: [
    // NgxSpinnerModule,
    BrowserModule,
    HttpClientModule,
    AppRoutingModule,
    // FormsModule,
    BrowserAnimationsModule, // Root routing
    NgbModule,
    SharedModule
  ],
  providers: [],
  bootstrap: [AppComponent],
})
export class AppModule { }
