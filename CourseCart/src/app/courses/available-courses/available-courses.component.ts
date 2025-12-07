import { Component, OnInit } from '@angular/core';
import Swal from 'sweetalert2';
import { ServerService } from '../../server.service';

@Component({
  selector: 'app-available-courses',
  templateUrl: './available-courses.component.html',
  styleUrls: ['./available-courses.component.css'],
})
export class AvailableCoursesComponent {
  constructor(private serverService: ServerService) { }
  showAuthModal = false;
  isLoading = true; /* ⏳ Loading State */
  data: any[] = [];
  lstType: any[] = [];
  // Filters
  searchTerm = '';
  levelFilter: string = 'all';
  sortBy: 'popular' | 'priceLow' | 'priceHigh' = 'popular';

  hostAddress = this.serverService.hostAddress + 'media/';

  ngOnInit(): void {
    this.getCourseData();
  }

  getCourseData() {
    this.isLoading = true;
    this.serverService.getList('course/course_list').subscribe(
      (response) => {
        if (response.status == 1) {
          this.data = response.data;
          this.lstType = response.type;
        } else {
          Swal.fire({
            icon: 'error',
            text: response.reason,
          });
        }
        this.isLoading = false; /* Stop Loading */
      },
      () => {
        this.isLoading = false; /* Stop Loading */
        Swal.fire({
          icon: 'error',
          text: 'Something went wrong',
        });
      }
    );
  }

  // FILTER
  get filteredApiCourses() {
    let result = [...this.data];

    const term = this.searchTerm.toLowerCase();

    // SEARCH
    if (term) {
      result = result.filter(
        (c: any) =>
          (c.vchr_name || '').toLowerCase().includes(term) ||
          (c.txt_description || '').toLowerCase().includes(term) ||
          (c.json_details || []).some((tag: string) =>
            tag.toLowerCase().includes(term)
          )
      );
    }

    // LEVEL
    if (this.levelFilter !== 'all') {
      result = result.filter(
        (c: any) => c.fk_type__vchr_name === this.levelFilter
      );
    }

    // SORT
    switch (this.sortBy) {
      case 'priceLow':
        result.sort((a, b) => a.dbl_amount - b.dbl_amount);
        break;

      case 'priceHigh':
        result.sort((a, b) => b.dbl_amount - a.dbl_amount);
        break;
    }

    return result;
  }

  // ⭐ Add to Cart Action
  addToCart(course: any) {
    const token = localStorage.getItem('Tokeniser');
    if (!token) {
      this.showAuthModal = true;
      return;
    }

    const dctData = {
      intCourseId: course.pk_bint_id,
    };

    this.serverService.postData('course/cart', dctData).subscribe(
      (response: any) => {
        if (response['status'] === 1) {
          Swal.fire({
            title: 'Added to Cart!',
            text: `${course.vchr_name} has been added.`,
            icon: 'success',
            timer: 1500,
            showConfirmButton: false,
          });
          // 🔄 Update Badge
          this.serverService.fetchCartUpdates();
        } else {
          Swal.fire({
            icon: 'error',
            text: response['reason'],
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

  closeLoginModal() {
    this.showAuthModal = false;
  }
}
