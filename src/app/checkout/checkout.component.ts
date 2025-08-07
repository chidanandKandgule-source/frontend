import { Component, ViewEncapsulation } from '@angular/core';
import { ZuoraPaymentService } from '../services/zuora-payment.service';
import { CommonModule } from '@angular/common';
import { LoaderComponent } from '../shared/loader/loader.component';
import { HttpClient, HttpClientModule, HttpHeaders } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
import { CurrencyMapping } from '../constants/currency-mapping';
declare const Zuora: any;
@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule,LoaderComponent,HttpClientModule],  
  providers: [ZuoraPaymentService], // local to this component
  templateUrl: './checkout.component.html',
  styleUrl: './checkout.component.css'
})
export class CheckoutComponent {
currencyList = CurrencyMapping;
invoiceData:any
invoiceWithCCData:any
totalAmount:any
isLoading: boolean = false;
paidInvioce = false;

  constructor(private zuorapayment: ZuoraPaymentService,private router: Router,private route: ActivatedRoute) {}

  async ngOnInit(): Promise<void> {
      this.isLoading = true;
      let invoiceId = '';
      try {
         this.route.params.subscribe(params => {
         invoiceId = params['invoiceId'];
      });

      if(invoiceId.includes('INV') || invoiceId.includes('INV-') || invoiceId.includes('-')) {
        this.isLoading = false;
            window.alert('Invalid Request. Please contact our Collections Team at collections@surveymonkey.com to get an updated payment link.');
      } else {
         // Step 1: Load Zuora script
         await this.fetchInvoiceDetails(invoiceId);
      }
         } catch (error) {
            window.alert('Zuora script load error:' + ' ' + error);
            this.isLoading = false;
             }
       }

  fetchInvoiceDetails(invoiceId:string){
    this.isLoading = true;
       this.zuorapayment.getInvoiceById(invoiceId).subscribe({
          next: (data) => {
             this.invoiceData = data.invoice;
             // console.log("Invoice Data:", data);
              this.invoiceWithCCData = data.invoiceWithCCDetails;
              const calculatedAmount = this.invoiceWithCCData.CCEligible__c == true ? this.calculateFee(this.invoiceData.balance, this.invoiceWithCCData.CCFee__c) :{ fee:0 , total: this.invoiceData.balance.toFixed(2) };
              this.totalAmount = calculatedAmount.total;
              this.invoiceData['fee'] = calculatedAmount.fee;
              this.invoiceData['totalWithFee'] = calculatedAmount.total;
              if(this.invoiceData.balance == 0) {
                this.paidInvioce = true
                this.isLoading = false;
              } else {
                 this.mountZuoraForm(); 
              }
            },
            error: (err) => {
              if(err.error.error == 'Invoice ID not found in invoice data'){
                  window.alert('Invoice not found. Please contact our Collections Team at collections@surveymonkey.com to get an updated payment link.');
                  this.isLoading = false;
                  // this.router.navigate(['/pagenotfound', { message: 'Invoice not found' }]);
              } else{
                  window.alert('Error fetching invoice:' + ' ' + err.error.error);
                    this.isLoading = false;
                  //  this.router.navigate(['/pagenotfound', { message: err.error.error }]);
              }
             
              // Optionally, show a user-friendly message
            
            }
       });
    }

   calculateFee(amount:any, feeRate:any) {
       const fee = (parseFloat(amount)  * (feeRate / 100)).toFixed(2);
       const total = (amount + parseFloat(fee)).toFixed(2);
        return { fee, total };
    }
  

async mountZuoraForm() {
  this.isLoading = true;
  try {
    // Step 1: Load the Zuora V3 script
    await this.loadZuoraScript();
    // Step 2: Initialize the Zuora SDK with the publishable key
    const publishableKey = 'pk_rO0ABXe7AHGs7QAFd2sCABJ1c19jZW50cmFsX3NhbmRib3gACDEwMDAwOTQ5ACAxMjI0Njk1YzJjOGM0N2UxOTViZDM4ZWE2NmZkNjAwMAAgOGE4YWEzMTY5NzBiMTMwOTAxOTczMDhhYmJjYzdiOTMAAAGXMIq7zwBGMEQCIF4i_jZnpvaHzpy-kfCL2IyyaTFCYWgLVGvfDBBl11DHAiA8szntrAXACG3DZlizfIedCR5ezCGnVYQRI7MPdAeKvA==';
    const zuora = (window as any).Zuora(publishableKey);

    // Step 3: Configure and mount the Zuora form
      const configuration = {
      profile: "PF-00000002",
      locale: 'en',
      region: 'US',
      isBillingStateOptional: true,
      currency: this.invoiceData.currency,
      amount: this.invoiceData.totalWithFee, 

       createPaymentSession: () => {
        this.isLoading = true;
         const payload = {
            currency: this.invoiceData.currency,
            accountId: this.invoiceData.accountId,
            amount: this.invoiceData.totalWithFee,
            invoiceId: this.invoiceData.invoiceNumber
           
       };
        return new Promise((resolve, reject) => {
            this.zuorapayment.createPaymentSessionWithAmount(payload).subscribe({
              next: (res) => {
                this.isLoading = false;
                resolve(res);
              },
              error: (err) => {
                this.isLoading = false;
                console.error('❌ Error creating payment session:', err);
                reject(err);
              }
            });
          });
      },
        onComplete: (result: any) => {
          if (result.success) {
            this.isLoading = true;
            let payload = {   
              paymentId: result.paymentId,
              amount: this.invoiceData.balance,
              invoiceId: this.invoiceData.id,
              accountingCode: this.currencyList.find((currency) => currency.Name === this.invoiceData.currency)?.Accounting_Code__c
            }
             this.zuorapayment.applyPayment(payload).subscribe({
              next: (res:any) => {
                if(res.applyPaymentResponse.success) {
                this.isLoading = false;
                 this.router.navigate(['/payment-success', result.paymentId]);
                } else {
                    this.isLoading = false;
                    console.error('❌ Payment application failed:', res);
                    window.alert('Failed to apply payment: ' + res.applyPaymentResponse.reasons?.[0]?.message);
                    // Optionally add: debugger;
                  }
              },
              error: (err) => {
                this.isLoading = false;
                console.error('❌ Error creating payment session:', err);
                window.alert('Error applying payment: ' + err);
              }
            });
           
          } else {
             this.isLoading = false;
            window.alert('Payment failed: ' + result.error?.message);
          }
        }
      };
         
          const form = await zuora.createPaymentForm(configuration);
          form.mount('#zuora-payment-form');
          setTimeout(() => {
              this.isLoading = false;
          },1000); // Wait for 1 second to ensure the form is mounted
        
         } catch (err) {
            window.alert('Failed to load Zuora or mount form Please refresh and try again' + ' ' + err);
            this.isLoading = false;
         }
    } 

    private loadZuoraScript(): Promise<void> {
      return new Promise((resolve, reject) => {
        const scriptUrl = 'https://js.zuora.com/payment/sandbox/v3/zuora.js';
        if (document.querySelector(`script[src="${scriptUrl}"]`)) {
          resolve();
          return;
        }
        const script = document.createElement('script');
        script.src = scriptUrl;
        script.onload = () => resolve();
        script.onerror = () => reject('Failed to load Zuora script');
        document.body.appendChild(script);
      });
    }
}
