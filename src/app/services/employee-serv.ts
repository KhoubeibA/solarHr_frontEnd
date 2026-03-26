import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class EmployeeServ {
  private apiUrl = 'http://localhost:3000/api/employees';

  constructor(private http: HttpClient) {}

  getEmployees(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/AllEmployees`);
  }
  create(employeeData: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/newEmployee`, employeeData);
  }
  updateEmployee(employee: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/updateEmployee/${employee.id}`, employee);
  }
  deleteEmployee(id:any):Observable<any>{
    return this.http.delete<any>(`${this.apiUrl}/deleteEmployee/${id}`);
  }
}
