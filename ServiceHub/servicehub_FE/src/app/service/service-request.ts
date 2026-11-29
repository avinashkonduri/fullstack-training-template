import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ServiceRequest } from '../models/service-request.model';

@Injectable({
  providedIn: 'root',
})
export class ServiceRequestService {

  private http =  inject(HttpClient)
  // getServiceRequest() {
  // let serviceRequest = [
  //     {
  //       requestId: 'SR-10245',
  //       title: 'VPN connection issue',
  //       category: 'Network',
  //       priority: 'High',
  //       status: 'In Progress',
  //       assignedTo: 'Ravi Kumar',
  //     },
  //     {
  //       requestId: 'SR-10244',
  //       title: 'Laptop performance issue',
  //       category: 'Hardware',
  //       priority: 'Medium',
  //       status: 'Open',
  //       assignedTo: 'Unassigned',
  //     },
  //     {
  //       requestId: 'SR-10243',
  //       title: 'Outlook access request',
  //       category: 'Software',
  //       priority: 'Low',
  //       status: 'Resolved',
  //       assignedTo: 'Anil Sharma',
  //     },
  //     {
  //       requestId: 'SR-10242',
  //       title: 'New software installation',
  //       category: 'Access',
  //       priority: 'High',
  //       status: 'Waiting',
  //       assignedTo: 'Priya Reddy',
  //     },
  //   ];

  //   return serviceRequest;
  // }

  // private readonly apiUrl = '/data/request.json';
  private readonly apiUrl = 'http://localhost:3000/api/service-requests';

getServiceRequest(): Observable<any>{
  return this.http.get<ServiceRequest[]>(this.apiUrl);
}

getDummyData(): Observable<any[]>{
  return this.http.get<any[]>('https://reqres.in/api/users?page=2');
}

getRequestById(id: number): Observable<any> {
  const url = `${this.apiUrl}/${id}`;
  return this.http.get<ServiceRequest>(url);  
}

createServiceRequest(request: any): Observable<any> {
  return this.http.post<any>(this.apiUrl, request); 
}

updateServiceRequest(id: number, request: any): Observable<any> {
  const url = `${this.apiUrl}/${id}`;
  return this.http.put<any>(url, request);  
}

deleteServiceRequest(id: number): Observable<any> {
  const url = `${this.apiUrl}/${id}`;
  return this.http.delete<any>(url);    
}
}
