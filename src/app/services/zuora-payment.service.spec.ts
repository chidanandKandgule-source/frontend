import { TestBed } from '@angular/core/testing';

import { ZuoraPaymentService } from './zuora-payment.service';

describe('ZuoraPaymentService', () => {
  let service: ZuoraPaymentService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ZuoraPaymentService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
