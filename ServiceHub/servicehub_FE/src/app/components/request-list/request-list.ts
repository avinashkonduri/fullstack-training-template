import { Component, input } from '@angular/core';
import { ServiceRequest } from '../../models/service-request.model';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'tr[app-request-list]',
  imports: [RouterModule],
  templateUrl: './request-list.html',
  styleUrl: './request-list.css',
})
export class RequestList {
  request = input.required<ServiceRequest>();
}
