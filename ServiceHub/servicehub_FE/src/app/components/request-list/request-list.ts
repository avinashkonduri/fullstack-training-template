import { Component, EventEmitter, input, Output, output, signal } from '@angular/core';
import { ServiceRequest } from '../../models/service-request.model';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'tr[app-request-list]',
  imports: [RouterModule],
  templateUrl: './request-list.html',
  styleUrl: './request-list.css',
    host: {
    '[class.highlight-row]': 'isHighlighted()'
  }
})
export class RequestList {
  // Parent to Child
  request = input.required<ServiceRequest>();
 @Output()
  edit = new EventEmitter<ServiceRequest>();

  @Output()
  delete = new EventEmitter<number>();
 isHighlighted = signal(false);
  // Child to Parent
  // edit = output<ServiceRequest>();

  // delete = output<number>();

  onEdit(): void {
    this.edit.emit(this.request());
  }

  onDelete(): void {
    this.delete.emit(this.request().id);
  }

  highlight(): void {
    this.isHighlighted.set(true);
  }

  removeHighlight(): void {
    this.isHighlighted.set(false);
  }

  toggleHighlight(): void {
    this.isHighlighted.update(value => !value);
  }
}
