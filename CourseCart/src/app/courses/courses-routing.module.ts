import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AvailableCoursesComponent } from './available-courses/available-courses.component';
import { CartComponent } from './cart/cart.component';
import { PurchasedCoursesComponent } from './purchased-courses/purchased-courses.component';

const routes: Routes = [
  { path: 'available-courses', component: AvailableCoursesComponent },
  { path: 'cart', component: CartComponent },
  { path: 'purchased-courses', component: PurchasedCoursesComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CoursesRoutingModule {}
