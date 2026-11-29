import { computed, Injectable, signal } from '@angular/core';
import { ServiceRequest } from '../models/service-request.model';

@Injectable({
  providedIn: 'root',
})
export class RequestState {

  private requestState = signal<ServiceRequest[]>([]);

  readonly requests = this.requestState.asReadonly();

  readonly totalRequests = computed(() =>
    this.requests().length
  );

  readonly openRequests = computed(() =>
    this.requests().filter(
      request => request.status === 'Open'
    ).length
  );

  readonly inProgressRequests = computed(() =>
    this.requests().filter(
      request => request.status === 'In Progress'
    ).length
  );

  readonly resolvedRequests = computed(() =>
    this.requests().filter(
      request => request.status === 'Resolved'
    ).length
  );

  readonly highPriorityRequests = computed(() =>
    this.requests().filter(
      request =>
        request.priority === 'High' ||
        request.priority === 'Critical'
    ).length
  );

  setRequests(requests: ServiceRequest[]): void {

    this.requestState.set(requests);

  }

  addRequest(request: ServiceRequest): void {

    this.requestState.update(requests => [
      request,
      ...requests
    ]);

  }

  updateRequest(updatedRequest: ServiceRequest): void {

    this.requestState.update(requests =>

      requests.map(request =>
        request.id === updatedRequest.id
          ? updatedRequest
          : request
      )

    );

  }

  deleteRequest(id: number): void {

    this.requestState.update(requests =>

      requests.filter(request => request.id !== id)

    );

  }

}
