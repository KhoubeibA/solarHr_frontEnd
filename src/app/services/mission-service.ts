import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class MissionService {

  private apiUrl = 'http://localhost:3000/api/missions';

  constructor(private http: HttpClient) { }

  getMissions(): Observable<any[]> {
    const url = `${this.apiUrl}/all?t=${new Date().getTime()}`;
    return this.http.get<any[]>(url);
  }
   getMissionWithEmployees(missionId: any): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/missionDetails/${missionId}`);
  }
  removeEmployeeFromMission(missionId: number, employeeId: number): Observable<any> {
  return this.http.delete(`${this.apiUrl}/removeEmployee`, {
    body: {
      mission_id: missionId,
      employee_id: employeeId
    }
  });
}
   // ✅ Get all available employees (not assigned yet)
  getAvailableEmployees(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/availableEmployees`);
  }

  // ✅ Assign employee to a mission
  assignEmployeeToMission(missionId: any, employeeId: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/missions/${missionId}/assign`, { employeeId });
  }


  createMission(mission: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/create`, mission);
  }

  updateMission(id: number, mission: any): Observable<any> {
  return this.http.put<any>(
    `${this.apiUrl}/update/${id}`,
    mission
  );
}

  deleteMission(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${id}`);
  }
}