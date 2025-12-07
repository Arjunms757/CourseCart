import { Component, OnInit } from '@angular/core';
import { ServerService } from '../../server.service';
import Swal from 'sweetalert2';
import { Router } from '@angular/router';

interface PurchasedCourse {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  progress: number;
  purchasedDate: string;
}

@Component({
  selector: 'app-purchased-courses',
  templateUrl: './purchased-courses.component.html',
  styleUrls: ['./purchased-courses.component.css'],
})
export class PurchasedCoursesComponent implements OnInit {
  constructor(private serverService: ServerService, private router: Router) { }
  lstData: any = [];
  isLoading = true;
  hostAddress = this.serverService.hostAddress + 'media/'

  ngOnInit(): void {
    if (localStorage.getItem('Tokeniser') && localStorage.getItem('Tokeniser') != null && localStorage.getItem('Tokeniser') != undefined) {
      this.getData();
    } else {
      this.router.navigateByUrl('/products/available-products');
    }
  }

  getData() {
    this.isLoading = true;
    this.serverService.getData('course/purchase').subscribe(
      (response) => {
        if (response.body.status == 1) {
          this.lstData = response.body.data;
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


}
