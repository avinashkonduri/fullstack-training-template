import { HttpClient } from '@angular/common/http';
import { Component, computed, inject, OnInit, signal, viewChild, viewChildren } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ServiceRequest } from '../../models/service-request.model';
import { RouterModule } from '@angular/router';
import { RequestCard } from '../../components/request-card/request-card';
import { RequestList } from '../../components/request-list/request-list';
import { ServiceRequestService } from '../../service/service-request';
import { RequestModal } from '../../components/request-modal/request-modal';
import { finalize } from 'rxjs';
import { RequestState } from '../../service/request-state';
// Team Member Model
interface TeamMember {
  initials: string;
  name: string;
  role: string;
  availability: string;
  avatarClass: string;
}

// Category Model
interface RequestCategory {
  name: string;
  percentage: number;
  cssClass: string;
}
@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule, RouterModule, RequestModal, RequestList],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent implements OnInit {
  private requestState = inject(RequestState);
  requestRows = viewChildren(RequestList);
  private fb = inject(FormBuilder);
  isSaving = signal(false);
  //   @ViewChild(RequestModal)
  // requestModal!: RequestModal;
  requestModal = viewChild.required(RequestModal);

  isEditMode = signal(false);

  modalTitle = computed(() =>
    this.isEditMode() ? 'Update Service Request' : 'Create Service Request',
  );
  serviceRequestForm: FormGroup = this.fb.group({
    id: [0],
    requestId: ['', Validators.required],
    title: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(100)]],
    category: ['', Validators.required],
    priority: ['Medium', Validators.required],
    status: ['Open', Validators.required],
    assignedTo: [''],
    requestedBy: ['', Validators.required],
    createdAt: [new Date().toISOString().split('T')[0]],
    description: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(500)]],
  });

  categories = ['Hardware', 'Software', 'Network', 'Email', 'Access Management', 'Other'];

  priorities = ['Low', 'Medium', 'High', 'Critical'];

  statuses = ['Open', 'In Progress', 'Waiting', 'Resolved'];
  // 1. Dashboard information
  pageTitle = signal('Dashboard');

  count = signal(0);

  pageDescription = signal("Here is what's happening with your service requests today.");

  footerText = signal('ServiceHub Training Project · Angular 21 Signals');

  // 2. Dashboard summary


serviceRequests1 = this.requestState.requests;

openRequests = this.requestState.openRequests;

inProgressRequests = this.requestState.inProgressRequests;

resolvedRequests = this.requestState.resolvedRequests;

highPriorityRequests = this.requestState.highPriorityRequests;

  // 3. Search and status filter
  searchText = signal('');
  selectedStatus = signal('All');

  // 4. Service requests
  serviceRequests = signal<ServiceRequest[]>([]);
  // serviceRequests: ServiceRequest[] = [];

  // 5. Category statistics
  requestCategories = signal<RequestCategory[]>([]);

  // 6. Team availability
  teamMembers = signal<TeamMember[]>([
    {
      initials: 'RK',
      name: 'Ravi Kumar',
      role: 'Network Support',
      availability: 'Available',
      avatarClass: 'avatar-green',
    },
    {
      initials: 'AS',
      name: 'Anil Sharma',
      role: 'Application Support',
      availability: 'Busy',
      avatarClass: 'avatar-blue',
    },
    {
      initials: 'PR',
      name: 'Priya Reddy',
      role: 'Hardware Support',
      availability: 'Available',
      avatarClass: 'avatar-purple',
    },
  ]);
  requestId: string | undefined;

  constructor(private serviceRequestService: ServiceRequestService) {}

  ngOnInit(): void {
    this.loadRequests();
    this.serviceRequestService.getServiceRequest().subscribe((resp:any) => {
      this.serviceRequests.set(resp.data);
    });

    this.serviceRequestService.getDummyData().subscribe((res:any) => {
      console.log(res);
    });
    //  this.serviceRequests.set(this.serviceRequestService.getServiceRequest())
    // this.serviceRequests = this.serviceRequestService.getServiceRequest();
    // this.requestCategories.set(this.categoryService.getCategories())
  }
  // 7. Computed signal: filtered requests
  filteredRequests = computed(() => {
    const search = this.searchText().trim().toLowerCase();
    const status = this.selectedStatus();

    return this.serviceRequests().filter((request) => {
      const matchesSearch =
        request.requestId.toLowerCase().includes(search) ||
        request.title.toLowerCase().includes(search) ||
        request.category.toLowerCase().includes(search) ||
        request.assignedTo.toLowerCase().includes(search);

      const matchesStatus = status === 'All' || request.status === status;

      return matchesSearch && matchesStatus;
    });
  });
  // 8. Event handler: Create Request
  // createRequest(): void {
  //   console.log(this.serviceRequests().length);
  //   const maxRequestId = Math.max(...this.serviceRequests().map(r => parseInt(r.requestId.split('-')[2])));
  //   this.requestId = 'SR-2026-' + (maxRequestId + 1).toString().padStart(3, '0');
  // }

  createRequest(): void {
    this.isEditMode.set(false);

    this.serviceRequestForm.reset({
      id: 0,
      requestId: '',
      title: '',
      category: '',
      priority: 'Medium',
      status: 'Open',
      assignedTo: '',
      requestedBy: '',
      createdAt: new Date().toISOString().split('T')[0],
      description: '',
    });

    this.requestModal().show();
  }

  // 9. Event handler: View all requests
  viewAllRequests(): void {
    alert('View All Service Requests clicked!');
  }

  // 10. Event handler: Search
  onSearchChange(value: string): void {
    this.searchText.set(value);
  }

  // 11. Event handler: Status filter
  onStatusChange(value: string): void {
    this.selectedStatus.set(value);
  }

  // 12. Clear filters
  clearFilters(): void {
    this.searchText.set('');
    this.selectedStatus.set('All');
  }

  // 13. Dynamic priority CSS class
  getPriorityClass(priority: string): string {
    switch (priority.toLowerCase()) {
      case 'high':
        return 'high';
      case 'medium':
        return 'medium';
      case 'low':
        return 'low';
      default:
        return '';
    }
  }

  // 14. Dynamic status CSS class
  getStatusClass(status: string): string {
    switch (status.toLowerCase()) {
      case 'in progress':
        return 'in-progress';
      case 'open':
        return 'open';
      case 'resolved':
        return 'resolved';
      case 'waiting':
        return 'waiting';
      default:
        return '';
    }
  }

  increment() {
    this.count.update((val) => val + 1);
  }

  get f() {
    return this.serviceRequestForm.controls;
  }

  //   editRequest(request: ServiceRequest): void {

  //   console.log('Received from child:', request);

  //   this.serviceRequestForm.patchValue(request);

  // }
  editRequest(request: ServiceRequest): void {
    this.isEditMode.set(true);

    this.serviceRequestForm.patchValue(request);

    this.requestModal().show();
  }
  closeModal(): void {
    this.requestModal().hide();
  }
  onSubmit() {
    // TODO: Use output() with form value
    this.serviceRequestForm.get('requestId')?.setValue(this.requestId);
    console.warn(this.serviceRequestForm.value);
    this.serviceRequestService
      .createServiceRequest(this.serviceRequestForm.value)
      .subscribe((resp: any) => {
        console.log('Service request created:', resp);
        // Optionally, you can reset the form or perform other actions here
      });
  }

  onUpdate() {
    this.serviceRequestService
      .updateServiceRequest(this.serviceRequestForm.value.id, this.serviceRequestForm.value)
      .subscribe((resp: any) => {
        console.log('Service request updated:', resp);
        // Optionally, you can reset the form or perform other actions here
      });
  }

  deleteRequest(id: number): void {
    if (!confirm('Are you sure you want to delete this request?')) {
      return;
    }

    this.serviceRequestService.deleteServiceRequest(id).subscribe({
      next: () => {
        this.serviceRequests.update((requests) => requests.filter((request) => request.id !== id));

        console.log('Request deleted successfully');
      },

      error: (error: any) => {
        console.error('Unable to delete request:', error);
      },
    });
  }
  // this.requestModal.show();

  // this.requestModal.hide();
  saveRequest(): void {
    if (this.serviceRequestForm.invalid || this.isSaving()) {
      this.serviceRequestForm.markAllAsTouched();

      return;
    }

    const { id, requestId, createdAt, ...requestData } = this.serviceRequestForm.getRawValue();

    this.isSaving.set(true);

    const operation$ = this.isEditMode()
      ? this.serviceRequestService.updateServiceRequest(id, requestData)
      : this.serviceRequestService.createServiceRequest(requestData);

    operation$.pipe(finalize(() => this.isSaving.set(false))).subscribe({
      next: () => {
        this.loadRequests();

        this.requestModal().hide();
      },

      error: (error: any) => {
        console.error('Unable to save request:', error);
      },
    });
  }

  loadRequests(): void {

  this.serviceRequestService.getServiceRequest()
    .subscribe({

      next: response => {

        this.requestState.setRequests(response.data);

      },

      error: error => {

        console.error('Unable to load requests:', error);

      }

    });

}

  highlightHighPriority(): void {
    this.requestRows().forEach((row) => {
      if (row.request().priority === 'High' || row.request().priority === 'Critical') {
        row.highlight();
      } else {
        row.removeHighlight();
      }
    });
  }
  clearHighlights(): void {
    this.requestRows().forEach((row) => {
      row.removeHighlight();
    });
  }
  visibleRowCount = computed(() => this.requestRows().length);
}
