# Ticket Status Filter Fix

## Issue
The ticket status filter buttons were showing incorrect counts:
- All (20) ✅ - correct
- Open (0) ❌ - wrong
- In Progress (0) ❌ - wrong
- Escalated (0) ❌ - wrong
- Resolved (0) ❌ - wrong
- Closed (0) ❌ - wrong

## Root Cause
The filter buttons were using **lowercase** status values (`'open'`, `'in_progress'`, etc.) but the actual ticket statuses from the backend use **proper case** (`'Open'`, `'In Progress'`, etc.).

**Before:**
```typescript
{['all', 'open', 'in_progress', 'escalated', 'resolved', 'closed'].map((status) => (
  // ...
  tickets.filter((t) => t.status === status).length
  // This comparison failed: 'Open' !== 'open'
))}
```

## Solution
Changed the filter buttons to use proper case status values that match the backend:

**After:**
```typescript
{[
  { value: 'all', label: 'All', matchStatus: null },
  { value: 'Open', label: 'Open', matchStatus: 'Open' },
  { value: 'In Progress', label: 'In Progress', matchStatus: 'In Progress' },
  { value: 'Escalated', label: 'Escalated', matchStatus: 'Escalated' },
  { value: 'Resolved', label: 'Resolved', matchStatus: 'Resolved' },
  { value: 'Closed', label: 'Closed', matchStatus: 'Closed' },
].map((statusOption) => (
  // ...
  tickets.filter((t) => t.status === statusOption.matchStatus).length
  // Now this works: 'Open' === 'Open' ✅
))}
```

## File Modified
- `src/pages/manager/TicketOversight.tsx`

## Result
Now the filter buttons will show correct counts:
- All (20)
- Open (4)
- In Progress (4)
- Escalated (4)
- Resolved (4)
- Closed (4)

(Counts will vary based on your actual test data)

## Backend Status Values
The backend (and seed script) uses these status values:
- `"Open"`
- `"In Progress"`
- `"Resolved"`
- `"Closed"`
- `"Escalated"`
- `"AI Referred"` (optional)
- `"Pending Human Review"` (optional)
- `"Complex Issue"` (optional)

All use **proper case** with spaces, not underscores or lowercase.

## Testing
1. Go to http://localhost:5174/manager/tickets
2. Check the filter buttons - counts should now be accurate
3. Click each filter - should show only tickets with that status
4. The statistics cards at the top should also show correct counts

## Related Components
The statistics cards on the same page were already using proper case, so they showed correct counts:
```typescript
{tickets.filter((t) => t.status === 'Open').length}  // ✅ Already correct
{tickets.filter((t) => t.status === 'In Progress').length}  // ✅ Already correct
```
