import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ZuoraPaymentService {  
    //private backendUrl = 'http://localhost:8080'; 
    private backendUrl = 'https://zuora-backend-heh9fjcjg6ezh2bj.westus2-01.azurewebsites.net'; // Change if your backend is hosted elsewhere
   //private backendUrl = 'https://servey-monkey-backend-fhaadnh6emcfhtg7.australiaeast-01.azurewebsites.net'; // Local development server URL
    //private backendUrl = 'https://zuora-backend.surveymonkey.com'; // QA/Prod Environment server URL
  
  constructor(private http: HttpClient) {}
 
  
  getInvoiceById(invoiceId: string): Observable<any> {
    return this.http.get<any>(`${this.backendUrl}/zuora/invoice/${invoiceId}`);
  }

  createPaymentSessionWithAmount(payload:any): Observable<any> {
    return this.http.post<any>(`${this.backendUrl}/create-payment-session`, {
      currency:payload.currency,
      inaccountId: payload.accountId,
      amount: payload.amount,
      invoiceId: payload.invoiceId
    });
  }

  applyPayment(payload:any): Observable<any> {
    return this.http.post<any>(`${this.backendUrl}/apply-payment`, {
     paymentid: payload.paymentId,
      amount: payload.amount,
      invoiceId: payload.invoiceId,
      accountingCode:payload.accountingCode 
    });
  }
  
}
