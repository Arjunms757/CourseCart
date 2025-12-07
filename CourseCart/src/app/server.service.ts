import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import {
  HttpHeaders,
  HttpClient,
  HttpResponse,
  HttpErrorResponse,
} from '@angular/common/http';
import { catchError, map } from 'rxjs/operators';
import Swal from 'sweetalert2';
import { Router } from '@angular/router';

export interface User {
  email: string;
  name: string;
  avatar?: string;
  token?: string;
}

@Injectable({
  providedIn: 'root'
})

export class ServerService {

  hostAddress = 'http://13.62.189.70:8000/';


  // -------------------- AUTH STATE --------------------
  private _user = new BehaviorSubject<User | null>(null);
  user$ = this._user.asObservable();

  // -------------------- CART STATE --------------------
  private _cartItems = new BehaviorSubject<any[]>([]);
  cartItems$ = this._cartItems.asObservable();

  constructor(private http: HttpClient, private router: Router) { }

  // =======================================================
  //                    GLOBAL POST METHOD
  // =======================================================


  LoginCheck(url: string, data: any) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });

    return this.http.post(this.hostAddress + url, data, { headers }).pipe(
      map((res: any) => res),
      catchError((error) => {
        if (error.status === 403) {
          this.router.navigateByUrl('/courses/available-courses');

          Swal.fire({
            position: 'center',
            title: 'Session expired',
            icon: 'error',
          });
        }

        return throwError(() => 'Something went wrong');
      })
    );
  }

  getList(url: string) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });

    return this.http.get(this.hostAddress + url).pipe(
      map((res: any) => res),
      catchError((error) => {
        if (error.status === 403) {
          this.router.navigateByUrl('/courses/available-courses');

          Swal.fire({
            position: 'center',
            title: 'Session expired',
            icon: 'error',
          });
        }

        return throwError(() => 'Something went wrong');
      })
    );
  }

  postData(url: string, data: any): Observable<any> {
    const token = localStorage.getItem('Tokeniser');
    const headers = new HttpHeaders({
      Authorization: 'JWT ' + token
    });

    return this.http.post(this.hostAddress + url, data, { headers: headers }).pipe(
      map((res: any) => res),
      catchError((error) => {
        if (error.status === 401 || error.status === 403) {
          this.router.navigateByUrl('/courses/available-courses');

          Swal.fire({
            position: 'center',
            title: 'Session expired',
            icon: 'error',
          });
        }

        return throwError(() => 'Something went wrong');
      })
    );
  }

  putData(url: string, data: any): Observable<any> {
    const token = localStorage.getItem('Tokeniser');
    const headers = new HttpHeaders({
      Authorization: 'JWT ' + token
    });

    return this.http.put(this.hostAddress + url, data, { headers: headers }).pipe(
      map((res: any) => res),
      catchError((error) => {
        if (error.status === 401 || error.status === 403) {
          this.router.navigateByUrl('/courses/available-courses');

          Swal.fire({
            position: 'center',
            title: 'Session expired',
            icon: 'error',
          });
        }

        return throwError(() => 'Something went wrong');
      })
    );
  }


  getData(url: any, params = ''): Observable<any> {
    const token = localStorage.getItem('Tokeniser');
    const header = new HttpHeaders({ Authorization: 'JWT ' + token });
    return this.http
      .get(this.hostAddress + url, { headers: header, observe: 'response' })
      .pipe(
        map((response: HttpResponse<any>) => {
          const data = response;
          return data;
        }),
        catchError((error: HttpErrorResponse): Observable<any> => {
          if (error.status == 401) {
            this.router.navigateByUrl('/courses/available-courses');
            Swal.fire({
              position: 'center',
              title: 'Warning',
              icon: 'error',
              text: 'Session expired',
            });
          }
          if (error.status == 403) {
            this.router.navigateByUrl('/courses/available-courses');
            Swal.fire({
              position: 'center',
              title: 'Warning',
              icon: 'error',
              text: error.error,
            });
          }
          if (error.status == 429) {
            Swal.fire({
              position: 'center',
              title: 'Error',
              icon: 'error',
              text: error.error.detail,
            });
          }
          return of(null);
        })
      );
  }


  logout() {
    localStorage.removeItem('user');
    this._user.next(null);
  }


  addToCart(item: any) {
    const updated = [...this._cartItems.value, item];
    this._cartItems.next(updated);
  }


  clearCart() {
    this._cartItems.next([]);
  }

  get cartCount() {
    return this._cartItems.value.length;
  }

  // 🔄 Sync Cart with Backend
  fetchCartUpdates() {
    const token = localStorage.getItem('Tokeniser');
    if (!token) {
      this._cartItems.next([]);
      return;
    }

    this.getData(`course/cart?t=${Date.now()}`).subscribe(
      (response) => {
        if (response && response.body && response.body.status === 1) {
          const items = response.body.data || [];
          this._cartItems.next(items);
        } else {
          this._cartItems.next([]);
        }
      },
      (error) => {
      }
    );
  }

}
