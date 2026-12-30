# AI-MedVault

## Audit history

Successful QR-sharing actions are recorded as append-only audit events. Patients
can view events associated with their account, and doctors can view only events
performed by their account. Audit records include actor/action metadata and
references to related records; document contents, QR tokens, credentials, and
encryption keys are not recorded.

Authenticated endpoints:

- `GET /api/protected/audit/my-logs` — patient history. Supports `page` and
  `limit` (maximum 100), plus an optional `action` filter.
- `GET /api/protected/audit/my-activity` — doctor activity. Supports `page` and
  `limit` (maximum 100).

Both endpoints require a bearer JWT and return `logs` with `pagination`
metadata. Access scope is derived from the authenticated account, not a
user-supplied patient or doctor ID.
