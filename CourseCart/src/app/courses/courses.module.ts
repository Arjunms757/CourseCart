import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { CoursesRoutingModule } from './courses-routing.module';
import { AvailableCoursesComponent } from './available-courses/available-courses.component';
import { CartComponent } from './cart/cart.component';
import { PurchasedCoursesComponent } from './purchased-courses/purchased-courses.component';
import { SharedModule } from '../shared/shared/shared.module';

@NgModule({
  declarations: [AvailableCoursesComponent, CartComponent, PurchasedCoursesComponent],
  imports: [
    CommonModule,
    FormsModule, // <<--- REQUIRED for ngModel
    CoursesRoutingModule,
    SharedModule
  ],
})
export class CoursesModule { }
