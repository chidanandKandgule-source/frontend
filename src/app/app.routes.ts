import { Routes } from '@angular/router';
import { CheckoutComponent } from './checkout/checkout.component';
import { PaymentSuccessComponent } from './payment-success/payment-success.component';
import { PagenotfoundComponent } from './pagenotfound/pagenotfound.component';

export const routes: Routes = [
{ path: 'checkout/:invoiceId', component: CheckoutComponent },
  //{ path: 'return', component: ReturnComponent },
  { path: '', redirectTo: 'checkout', pathMatch: 'full' },
  { path: 'payment-success/:id', component: PaymentSuccessComponent },
  { path: 'pagenotfound', component: PagenotfoundComponent },
];
