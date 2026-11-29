import { Component, EventEmitter, input, Output, output } from '@angular/core';
import { ServiceRequest } from '../../models/service-request.model';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'tr[app-request-list]',
  imports: [RouterModule],
  templateUrl: './request-list.html',
  styleUrl: './request-list.css',
})
export class RequestList {
  // Parent to Child
  request = input.required<ServiceRequest>();
 @Output()
  edit = new EventEmitter<ServiceRequest>();

  @Output()
  delete = new EventEmitter<number>();

  // Child to Parent
  // edit = output<ServiceRequest>();

  // delete = output<number>();

  onEdit(): void {
    this.edit.emit(this.request());
  }

  onDelete(): void {
    this.delete.emit(this.request().id);
  }
}
