import { Component, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { ServerService } from '../../server.service';

interface CartItem {
  id: string;
  title: string;
  thumbnailUrl: string;
  price: number;
}

@Component({
  selector: 'app-cart',
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.css'],
})


export class CartComponent {
  constructor(private serverService: ServerService, private router: Router) { }

  lstData: any[] = [];
  userEmail = localStorage.getItem('email')
  userName = localStorage.getItem('name')
  hostAddress = this.serverService.hostAddress + 'media/'
  intGrandTotal = 0
  isLoading = true;


  ngOnInit(): void {

    if (localStorage.getItem('Tokeniser') && localStorage.getItem('Tokeniser') != null && localStorage.getItem('Tokeniser') != undefined) {
      this.getData();
    } else {
      this.router.navigateByUrl('/products/available-products');
    }
  }


  removeItem(id: any) {
    let dctData = {
      intCartId: id
    }
    this.serverService.putData('course/cart', dctData).subscribe(
      (response) => {

        if (response.status == 1) {
          this.getData();
          // 🔄 Update Badge
          this.serverService.fetchCartUpdates();
        } else {
          Swal.fire({
            icon: 'error',
            text: response.reason,
          });
        }
      },
      () => {
        Swal.fire({
          icon: 'error',
          text: 'Something went wrong',
        });
      }
    );
  }

  trackByItemId(index: number, item: CartItem) {
    return item.id;
  }

  makePayment() {
    let dctData = {
      lstCart: this.lstData.map(ele => ele.pk_bint_id)
    }
    this.serverService.postData('course/purchase', dctData).subscribe(
      (response) => {

        if (response.status == 1) {
          this.openRazorpay(response.order, response.name, response.email);
        } else {
          Swal.fire({
            icon: 'error',
            text: response.reason,
          });
        }
      },
      () => {
        Swal.fire({
          icon: 'error',
          text: 'Something went wrong',
        });
      }
    );
  }


  getData() {
    this.isLoading = true;
    this.serverService.getData('course/cart').subscribe(
      (response) => {
        if (response.body.status == 1) {
          this.lstData = response.body.data;
          this.intGrandTotal = response.body.total_amount
        } else {
          Swal.fire({
            icon: 'error',
            text: response.reason,
          });
        }
        this.isLoading = false;
      },
      () => {
        this.isLoading = false;
        Swal.fire({
          icon: 'error',
          text: 'Something went wrong',
        });
      }
    );
  }

  openRazorpay(order: any, name: string, email: string) {

    const options: any = {
      key: order.key,
      amount: order.amount,
      currency: order.currency,
      name: 'Course Cart',
      description: '',
      order_id: order.id,

      prefill: {
        name: name,
        email: email
      },

      handler: (response: any) => {
        this.verifyPayment(response);
      }
    };

    const rzp = new (window as any).Razorpay(options);
    rzp.open();
  }

  verifyPayment(payment: any) {

    this.serverService.postData('course/verify_payment', payment).subscribe(
      (response) => {

        if (response.status == 1) {
          this.router.navigate(['/courses/purchased-courses']);
          this.getData();
          this.serverService.clearCart(); // 🔄 Optimistic Update
          this.serverService.fetchCartUpdates();
        } else {
          Swal.fire({
            icon: 'error',
            text: response.reason,
          });
        }
      },
      () => {
        Swal.fire({
          icon: 'error',
          text: 'Something went wrong',
        });
      }
    );
  }

}
