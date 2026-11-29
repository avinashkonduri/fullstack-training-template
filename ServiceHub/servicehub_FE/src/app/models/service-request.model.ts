
export interface ServiceRequest {
  getServiceRequest(): unknown;
  getDummyData(): unknown;
  createServiceRequest(value: any): unknown;
  updateServiceRequest(id: any, value: any): unknown;
  deleteServiceRequest(id: number): unknown;
  success: any;
  data(data: any): unknown;
  id: number;
  requestId: string;
  title: string;
  category: string;
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  status: 'Open' | 'In Progress' | 'Waiting' | 'Resolved';
  assignedTo: string;
  requestedBy: string;
  createdAt: string;
  description: string;
}
