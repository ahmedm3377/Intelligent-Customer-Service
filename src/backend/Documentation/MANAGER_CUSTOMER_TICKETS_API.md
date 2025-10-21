# Manager API - Customer & Ticket Access

## New Endpoints for Customer Ticket Management

These endpoints allow managers to view customer information and access their tickets for oversight and support purposes.

---

## Endpoints

### 1. Get All Customers

Retrieve a list of all customers in the system.

**Endpoint:** `GET /manager/customers`

**Headers:**
```
Authorization: Bearer {token}
```

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `skip` | integer | 0 | Number of records to skip |
| `limit` | integer | 100 | Maximum records to return (max: 500) |

**Example Request:**
```
GET /manager/customers?skip=0&limit=50
```

**Response (200 OK):**
```json
[
  {
    "customerID": 1,
    "firstName": "John",
    "lastName": "Doe",
    "email": "john.doe@example.com",
    "phone": "555-0123",
    "address": "123 Main St, City, State"
  },
  {
    "customerID": 2,
    "firstName": "Jane",
    "lastName": "Smith",
    "email": "jane.smith@example.com",
    "phone": "555-0456",
    "address": "456 Oak Ave, City, State"
  }
]
```

---

### 2. Get Customer's Tickets

Retrieve all tickets for a specific customer.

**Endpoint:** `GET /manager/customers/{customer_id}/tickets`

**Headers:**
```
Authorization: Bearer {token}
```

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `customer_id` | integer | The customer's ID |

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `skip` | integer | 0 | Number of records to skip |
| `limit` | integer | 100 | Maximum records to return (max: 500) |
| `status_filter` | string | null | Filter by status (e.g., "Open", "Resolved") |

**Example Request:**
```
GET /manager/customers/5/tickets?skip=0&limit=20&status_filter=Open
```

**Response (200 OK):**
```json
{
  "customer": {
    "customerID": 5,
    "firstName": "John",
    "lastName": "Doe",
    "email": "john.doe@example.com"
  },
  "tickets": [
    {
      "ticketID": 101,
      "customerID": 5,
      "supportAgentID": 2,
      "issueDescription": "Unable to login to my account",
      "status": "Open",
      "createdAt": "2025-10-19T10:30:00Z",
      "resolvedAt": null
    },
    {
      "ticketID": 105,
      "customerID": 5,
      "supportAgentID": 3,
      "issueDescription": "Payment not processing",
      "status": "Open",
      "createdAt": "2025-10-18T14:20:00Z",
      "resolvedAt": null
    }
  ],
  "total": 2
}
```

**Error Responses:**
- `404 Not Found` - Customer does not exist

---

## TypeScript Types

### Customer Type
```typescript
interface Customer {
  customerID: number;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  address?: string;
}
```

### Customer Tickets Response
```typescript
interface CustomerTicketsResponse {
  customer: {
    customerID: number;
    firstName: string;
    lastName: string;
    email: string;
  };
  tickets: Ticket[];
  total: number;
}

interface Ticket {
  ticketID: number;
  customerID: number;
  supportAgentID: number | null;
  issueDescription: string;
  status: string;
  createdAt: string;
  resolvedAt: string | null;
}
```

---

## React Examples

### Customer List Component

```typescript
// components/CustomerList.tsx
import React, { useEffect, useState } from 'react';
import { managerApi } from '../services/managerApi';

interface Customer {
  customerID: number;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  address?: string;
}

export const CustomerList: React.FC = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCustomers();
  }, []);

  const loadCustomers = async () => {
    try {
      setLoading(true);
      const data = await managerApi.getAllCustomers();
      setCustomers(data);
    } catch (err) {
      console.error('Failed to load customers:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading customers...</div>;

  return (
    <div className="customer-list">
      <h2>Customers</h2>
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {customers.map(customer => (
            <tr key={customer.customerID}>
              <td>{customer.customerID}</td>
              <td>{customer.firstName} {customer.lastName}</td>
              <td>{customer.email}</td>
              <td>{customer.phone || 'N/A'}</td>
              <td>
                <a href={`/manager/customers/${customer.customerID}/tickets`}>
                  View Tickets
                </a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
```

### Customer Tickets Component

```typescript
// components/CustomerTickets.tsx
import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { managerApi } from '../services/managerApi';

interface CustomerTicketsResponse {
  customer: {
    customerID: number;
    firstName: string;
    lastName: string;
    email: string;
  };
  tickets: Ticket[];
  total: number;
}

interface Ticket {
  ticketID: number;
  customerID: number;
  supportAgentID: number | null;
  issueDescription: string;
  status: string;
  createdAt: string;
  resolvedAt: string | null;
}

export const CustomerTickets: React.FC = () => {
  const { customerId } = useParams<{ customerId: string }>();
  const [data, setData] = useState<CustomerTicketsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('');

  useEffect(() => {
    if (customerId) {
      loadTickets();
    }
  }, [customerId, statusFilter]);

  const loadTickets = async () => {
    try {
      setLoading(true);
      const response = await managerApi.getCustomerTickets(
        parseInt(customerId!),
        0,
        100,
        statusFilter || undefined
      );
      setData(response);
    } catch (err) {
      console.error('Failed to load tickets:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading tickets...</div>;
  if (!data) return <div>No data available</div>;

  return (
    <div className="customer-tickets">
      <h2>Tickets for {data.customer.firstName} {data.customer.lastName}</h2>
      <p>Email: {data.customer.email}</p>
      <p>Total Tickets: {data.total}</p>

      <div className="filters">
        <label>
          Filter by Status:
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All</option>
            <option value="Open">Open</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
            <option value="Closed">Closed</option>
            <option value="Escalated">Escalated</option>
          </select>
        </label>
      </div>

      <table>
        <thead>
          <tr>
            <th>Ticket ID</th>
            <th>Issue</th>
            <th>Status</th>
            <th>Agent ID</th>
            <th>Created</th>
            <th>Resolved</th>
          </tr>
        </thead>
        <tbody>
          {data.tickets.map(ticket => (
            <tr key={ticket.ticketID}>
              <td>{ticket.ticketID}</td>
              <td>{ticket.issueDescription}</td>
              <td>
                <span className={`status-${ticket.status.toLowerCase()}`}>
                  {ticket.status}
                </span>
              </td>
              <td>{ticket.supportAgentID || 'Unassigned'}</td>
              <td>{new Date(ticket.createdAt).toLocaleDateString()}</td>
              <td>
                {ticket.resolvedAt 
                  ? new Date(ticket.resolvedAt).toLocaleDateString() 
                  : 'N/A'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
```

---

## API Service Updates

Add these methods to your `ManagerAPI` class:

```typescript
// services/managerApi.ts
class ManagerAPI {
  // ... existing methods ...

  // Customer Management
  async getAllCustomers(skip = 0, limit = 100) {
    const params = new URLSearchParams({
      skip: skip.toString(),
      limit: limit.toString()
    });

    const response = await fetch(`${BASE_URL}/manager/customers?${params}`, {
      headers: this.getHeaders()
    });

    if (!response.ok) throw new Error('Failed to fetch customers');
    return response.json();
  }

  async getCustomerTickets(
    customerId: number, 
    skip = 0, 
    limit = 100, 
    statusFilter?: string
  ) {
    const params = new URLSearchParams({
      skip: skip.toString(),
      limit: limit.toString()
    });
    if (statusFilter) params.append('status_filter', statusFilter);

    const response = await fetch(
      `${BASE_URL}/manager/customers/${customerId}/tickets?${params}`,
      { headers: this.getHeaders() }
    );

    if (!response.ok) throw new Error('Failed to fetch customer tickets');
    return response.json();
  }
}
```

---

## Use Cases

### 1. Customer Support Dashboard
Display all customers with quick access to their tickets:
```typescript
const [customers, setCustomers] = useState([]);

useEffect(() => {
  const load = async () => {
    const data = await managerApi.getAllCustomers();
    setCustomers(data);
  };
  load();
}, []);
```

### 2. Customer Detail Page
Show customer information with their ticket history:
```typescript
const { customerId } = useParams();
const [customerData, setCustomerData] = useState(null);

useEffect(() => {
  const load = async () => {
    const data = await managerApi.getCustomerTickets(customerId);
    setCustomerData(data);
  };
  load();
}, [customerId]);
```

### 3. Filtered Ticket View
Filter tickets by status for better management:
```typescript
const [status, setStatus] = useState('Open');
const [tickets, setTickets] = useState([]);

useEffect(() => {
  const load = async () => {
    const data = await managerApi.getCustomerTickets(
      customerId,
      0,
      100,
      status
    );
    setTickets(data.tickets);
  };
  load();
}, [customerId, status]);
```

---

## Postman Collection Updates

Add these requests to your Postman collection:

### Get All Customers
```
GET {{base_url}}/manager/customers?skip=0&limit=50
Authorization: Bearer {{manager_token}}
```

### Get Customer Tickets
```
GET {{base_url}}/manager/customers/5/tickets?skip=0&limit=20&status_filter=Open
Authorization: Bearer {{manager_token}}
```

---

## Summary

**New Endpoints:**
1. `GET /manager/customers` - List all customers
2. `GET /manager/customers/{customer_id}/tickets` - Get specific customer's tickets

**Features:**
- ✅ Pagination support
- ✅ Status filtering for tickets
- ✅ Customer information included in response
- ✅ Manager authentication required
- ✅ Error handling for invalid customer IDs

**Frontend Integration:**
- Customer list component
- Customer tickets component
- Filter by ticket status
- View customer details

---

**Last Updated:** October 19, 2025  
**Version:** 1.1  
**Added:** Customer and ticket access endpoints for managers
