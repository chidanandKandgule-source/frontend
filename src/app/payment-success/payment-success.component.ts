import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-payment-success',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './payment-success.component.html',
  styleUrl: './payment-success.component.css'
})
export class PaymentSuccessComponent {
 paymentId: string | null = null;

  constructor(private route: ActivatedRoute) {}
 

  ngOnInit(): void {
      this.route.params.subscribe(params => {
          const paymentId = params['id'];
          console.log('Payment ID:', paymentId);
      });
  }

}
