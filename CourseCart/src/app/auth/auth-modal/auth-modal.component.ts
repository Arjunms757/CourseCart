import { Component, EventEmitter, Output } from '@angular/core';
import { ServerService } from '../../server.service';
import Swal from 'sweetalert2';
import { Router } from '@angular/router';
// import { NgxSpinnerService } from 'ngx-spinner';

@Component({
  selector: 'app-auth-modal',
  templateUrl: './auth-modal.component.html',
  styleUrls: ['./auth-modal.component.css'],
})
export class AuthModalComponent {
  @Output() closeModal = new EventEmitter<void>();

  authMode: 'login' | 'register' = 'login';

  // Form fields
  userName = '';
  intOtp: any;
  intUserId: any;

  strName = '';
  strEmail = '';

  // UI State
  otpSent = false;
  otpSending = false;
  isVerifying = false; /* ⏳ Verify Loader */
  isRegistering = false; /* ⏳ Register Loader */
  timer = 60;
  timerInterval: any;

  constructor(
    private serverService: ServerService,
    public router: Router,
    // private spinner: NgxSpinnerService
  ) { }

  // -----------------------------------------
  // SWITCH BETWEEN LOGIN & REGISTER
  // -----------------------------------------
  switchMode(mode: 'login' | 'register') {
    this.authMode = mode;
    this.otpSent = false;
    this.otpSending = false
    this.intOtp = '';
    this.userName = '';
    clearInterval(this.timerInterval);
  }

  // -----------------------------------------
  // CLOSE MODAL
  // -----------------------------------------
  close() {
    clearInterval(this.timerInterval);
    this.closeModal.emit();
  }

  // -----------------------------------------
  // START TIMER
  // -----------------------------------------
  startTimer() {
    this.timer = 60;

    if (this.timerInterval) clearInterval(this.timerInterval);

    this.timerInterval = setInterval(() => {
      this.timer--;
      if (this.timer <= 0) clearInterval(this.timerInterval);
    }, 1000);
  }

  // -----------------------------------------
  // SEND OTP
  // -----------------------------------------
  sendOTP() {

    if (!this.userName.trim()) {
      Swal.fire({
        icon: 'warning',
        text: 'Please enter your email.',
      });
      return;
    }
    if (this.otpSending) {
      return;
    }

    this.otpSending = true;

    // this.spinner.show();
    const dctData = { username: this.userName };

    this.serverService.LoginCheck('course/login', dctData).subscribe(
      (response: any) => {
        // this.spinner.hide();
        this.otpSending = false;
        if (response.status === 1) {
          this.intUserId = response.user_id;
          this.otpSent = true;
          this.startTimer();
        } else {
          Swal.fire({
            icon: 'error',
            text: response.reason,
          });
        }
      },
      () => {
        this.otpSending = false;
        // this.spinner.hide();
        Swal.fire({ icon: 'error', text: 'Something went wrong' });
      }
    );
  }

  // -----------------------------------------
  // VERIFY OTP
  // -----------------------------------------
  verifyOTP() {
    if (!this.intOtp) {
      Swal.fire({ icon: 'warning', text: 'Please enter OTP' });
      return;
    }

    const dctData = {
      intUserId: this.intUserId,
      intOtp: this.intOtp,
    };

    this.isVerifying = true;

    this.serverService.LoginCheck('course/otp_verification', dctData).subscribe(
      (response: any) => {
        if (response.status === 1) {
          this.close();
          localStorage.setItem('Tokeniser', response.token);
          localStorage.setItem('name', response.name);
          localStorage.setItem('email', response.email);


          // Swal.fire({
          //   icon: 'success',
          //   text: 'Login Successfully',
          // });
          window.location.reload();

          // this.router.navigate(['/']);
        } else {
          Swal.fire({ icon: 'error', text: response.reason });
        }
      },
      () => {
        Swal.fire({ icon: 'error', text: 'Something went wrong' });
      }
    );
  }

  // -----------------------------------------
  // REGISTER USER
  // -----------------------------------------
  registerData(): void {
    if (this.isRegistering) {
      return;
    }

    const name = this.strName.trim();
    const email = this.strEmail.trim();

    const nameRegex = /^[A-Za-z ]+$/;
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

    if (!name) {
      Swal.fire({ icon: 'warning', text: 'Name is required' });
      return;
    }

    if (!nameRegex.test(name)) {
      Swal.fire({
        icon: 'warning',
        text: 'Name must contain only alphabets and spaces',
      });
      return;
    }

    if (!email) {
      Swal.fire({ icon: 'warning', text: 'Email is required' });
      return;
    }

    if (!emailRegex.test(email)) {
      Swal.fire({ icon: 'warning', text: 'Enter a valid email address' });
      return;
    }

    const dctData = { strName: name, strEmail: email };

    this.isRegistering = true;

    this.serverService.LoginCheck('course/register', dctData).subscribe(
      (response: any) => {
        if (response.status === 1) {
          this.close();

          setTimeout(() => {
            Swal.fire({
              icon: 'success',
              text: 'User Created Successfully',
              timer: 1800,
              showConfirmButton: false,
            });
          }, 50);

          this.router.navigate(['/courses/available-courses']);
        } else {
          this.isRegistering = false;
          Swal.fire({ icon: 'error', text: response.reason });
        }
      },
      () => {
        this.isRegistering = false;
        Swal.fire({ icon: 'error', text: 'Something went wrong' });
      }
    );
  }
}
