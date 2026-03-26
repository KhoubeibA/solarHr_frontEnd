import { TestBed } from '@angular/core/testing';

import { EmployeeServ } from './employee-serv';

describe('EmployeeServ', () => {
  let service: EmployeeServ;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(EmployeeServ);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
