# Alert Center — audit and implementation

## Existing flow (audit before implementation)

`server.js` loads models and starts `cron.taskAlert` in production → every minute
`Device.find({removed:false,isAlert:true})` → unbounded asynchronous ping fan-out
(10s timeout) → one `Alert` document per device per poll, including successful pings.
`Alert` has global `isView`, success/error status and 10-day TTL. Header Notification
loads generic `alert/list`, keeps a local count, opens a large modal and marks only
loaded rows read through one PATCH per row. No incident/recovery/acknowledgement,
per-user receipts, scheduler lease or realtime transport exists in this flow.
`alert/findIp` feeds existing connectivity/history views; preserve its response.
JWT middleware mounts appApi; roles use `req.admin`. All authenticated read roles
currently share device scope (no department ACL exists); do not invent one.

Reliable sources: ping alive/time/packetLoss; ServerProcess cpu.currentLoad,
memory.usage/total, disk _used/_blocks, configured services.running; UPS history
battery.capacity and output.load; NvrChannelState status. Agent Server.lastSeen
is a daily inventory timestamp, NOT a frequent heartbeat. ServerProcess defaults
to hourly snapshots; evaluate fresh snapshots once, use configurable overdue
threshold. No reliable DB connection, export failure, USB or command failure
source is wired into the alert pipeline; do not simulate these.

No Socket.IO/WebSocket/SSE found in notification flow. Reuse bounded, cleaned-up
30s polling with hidden-tab suspension; works across backend instances via MongoDB.
Old Alert documents/API are retained for compatibility. New incident collections
have no TTL. The legacy schema no longer declares TTL; existing MongoDB TTL indexes
must be removed by the explicit preparation script below. No deployed indexes were
changed during implementation.

## Implemented detection

- Shared backend job, once a minute in production; local overlap guard and renewable
  MongoDB lease across instances. Batches of 10 devices; no timer per device. Large
  fleets can take longer than a minute per sweep; overlapping sweeps are skipped.
- Three real echo requests per probe, configurable with `MONITORING_PING_REPLIES`
  (integer 1–5). This adds packets compared with the old single-echo probe, while
  retaining bounded concurrency and a 10-second per-reply timeout. Partial packet
  loss is evaluated only on reachable probes; complete loss belongs to unreachable
  incidents, avoiding a duplicate packet-loss incident for the same offline probe.
- Ping unreachable: two consecutive samples; latency: three samples >=300ms with
  recovery <=200ms; packet loss: three samples >=50% with recovery <=10%. Collector
  execution errors produce a separate collector rule, never confirmed offline.
- Actual ServerProcess CPU, RAM ratio, each disk ratio, and explicitly configured
  service state. Missing services/metrics do not imply healthy or stopped. Fresh
  snapshot IDs count once; repeated hourly snapshots do not satisfy confirmations.
- Agent snapshot overdue defaults to 3h, based on latest ServerProcess.created,
  not daily Server.lastSeen. This is data freshness, not proof of agent failure.
- UPS low battery and overload use existing hourly SNMP history. APC capacity is
  divided by 10 to normalize tenths of percent; output load is already percent.
- Stale/future-dated/invalid samples do not confirm recovery. Boolean/percentage
  ranges, thresholds and hysteresis are validated server-side.
- Configurable name, enabled, IP target, severity, thresholds, confirmation counts,
  cooldown and maximum sample age through Alert Rules. Comparators/source/metric
  come from the supported rule registry; no arbitrary code execution or unknown
  metric definitions. One configured severity per rule, not automatic tier escalation.

## Lifecycle and persistence

`MonitoringIncident.status`: ACTIVE → RECOVERED → CLOSED. Closing ACTIVE is rejected
with HTTP 409. Reopening a CLOSED incident returns to RECOVERED workflow and retains
technical recoveredAt/downtime. Only new monitoring evidence can declare an outage.
Acknowledgement is independent, atomic and records actor/time; assignment, notes,
closure and reopening append IncidentEvent timeline records. Concurrent acknowledgements
only change acknowledgement once.

Deduplication uses registry Device id + rule id + resource id. A unique partial
activeKey index permits only one active incident per key. MonitoringState has a
unique key, version CAS, sample deduplication and persisted pending effects. Incident
ids and observation sequences make effect retries idempotent after DB/process failure.
Recovery clears activeKey; a subsequent confirmed outage gets a new historical incident.
Minute probe slots also prevent two workers counting the same minute twice.

Collections added: MonitoringIncident, MonitoringRule, MonitoringState,
IncidentReceipt, MonitoringInbox, IncidentEvent, MonitoringAudit, MonitoringLease.
No legacy documents are rewritten or copied into invented historical incidents.
The former global Alert.isView is legacy metadata and is not used by Alert Center.

## Read state and delivery

IncidentReceipt has unique (userId, incidentId). The authenticated req.admin._id is
the only accepted user identity; body-supplied user ids are rejected. Read/unread
never changes technical status or acknowledgement. Recovery does not alter receipts.
MonitoringInbox stores a per-user mark-all watermark and generation token. Mark-all
is one atomic update, not N PATCH requests or a full-history write loop. Explicit
read/unread overrides in the current generation win, including same-millisecond
actions. New incidents after the watermark remain unread.

Unread counts use indexed creation timestamps plus per-user receipt corrections;
list data is paginated before user/assignee joins unless a read-status filter requires
the receipt predicate first. Raw diagnostic output is omitted from list responses.
Related active incidents on the same device are shown as context, not asserted causes.

In-app notifications are one entry per incident, reflecting its current lifecycle;
timeline changes do not each generate another unread entry. No external delivery is
enabled in this refactor. Existing configured NVR email delivery remains unchanged.
No Telegram integration was found; generic incident SMTP delivery needs a separate
explicit configuration/validation and delivery outbox, so it is not advertised as ready.

## API and UI

All routes below are under JWT-protected `/api/monitoring`:

| Method | Route | Access |
| --- | --- | --- |
| GET | /incidents, /incidents/:id, /incidents/:id/timeline | read |
| GET | /summary, /notifications, /rules, /departments | read |
| POST | /receipts, /read-all | read; current user only |
| POST | /acknowledge, /incidents/:id/actions | update |
| GET | /technicians | update; projected name fields only |
| PATCH | /rules/:id | admin or staffAdmin |

Actions: acknowledge, assign/unassign, note, close, reopen. Bulk requests are bounded
to 100 unique valid incident IDs. List page size <=100, timeline <=100 per page,
default latest timeline 50. Search is bounded and regex-escaped; sort fields and
filter enums are allowlisted. Rule modifications retain before/after audit entries.

- `/alerts`: KPI cards, device/IP/message search, severity/type/lifecycle/read/ack/
  rule/date/department filters, clear, sorting, server pagination, column visibility,
  bulk read/acknowledge, manual refresh, error/loading/empty states.
- Header bell: six recent entries, blue unread badge/dot independent of severity,
  quick navigation to full center; cached count retained during refresh.
- Detail drawer: summary, downtime/observations, copy IP, explicit read/unread,
  acknowledgement, technician assignment, notes, related device, paginated timeline.
  Raw output is collapsed under Technical Details.
- `/alert-rules`: editable rules; `/alter` retains existing monitoring-target CRUD,
  now labelled Monitoring targets to distinguish it from incident management.
- Existing English/Vietnamese translations and Ant Design light/dark styles reused.
  Responsive card/filter layouts are supplied; no new dependencies.
- One existing polling resource per active view, 30s, listener/timer cleanup,
  hidden-tab suspension. No sockets or per-second polling. Cross-instance delivery
  uses shared MongoDB; changes on another client can take up to the next poll.
  Recovered-today KPI uses the application's UTC+7 reporting day.

## Preparation, migration and rollback

No production DB writes, probes, email sends or deployment were performed here.
The script reads the DATABASE value from the same backend environment files; inspect
the intended environment and back up first. Run from `backend`:

```powershell
node scripts/prepare-alert-center.js
# Read-only dry run: report legacy count and retention indexes.
node scripts/prepare-alert-center.js --apply
# Create only new indexes/default rules and remove legacy Alert expiry TTL indexes.
```

The script never uses syncIndexes, deletes history, rewrites read flags or infers
historical recovery. Apply before enabling the new production scheduler. Scheduler
also verifies new indexes and seeds missing defaults once per process. APIs can show
empty new incident history until actual observations meet a rule. Legacy connectivity
history remains reachable through the existing device history screens/API.

Rollback: stop the new alert scheduler, redeploy the previous UI/cron, retain all new
collections for later rollout. Preserve the Alert TTL removal when rolling back, or
disable automatic index creation; reverting the old TTL declaration can otherwise
restore 10-day expiration. Do not delete the new collections or reseed over customized
rules. Retaining raw ping samples indefinitely grows storage; plan archival/retention
explicitly rather than silently deleting history.

## Validation and limits

Backend tests exercise confirmation/recovery, hysteresis/cooldown, missing data,
agent overdue, UPS units, concurrent same-sample detection, deduplication, write retry,
per-user receipt isolation, mark-all generations, permissions, bounded queries,
active-close rejection, concurrency/lease and collector errors. Frontend server-render
tests cover empty/error states, pagination configuration, distinct severity/read
indicators, role actions, detail acknowledgement and downtime after workflow reopen.

```powershell
node --test backend/tests/alert-center.test.js backend/tests/database-module.test.js backend/tests/cron-nvr.test.js backend/tests/infra-detail.test.js server-agent/tests/trackingTables.test.js frontend/tests/database-excel.test.cjs frontend/tests/infra-detail.test.cjs frontend/tests/administration.test.cjs frontend/tests/alert-center.test.cjs
```

Integration tests use deterministic in-memory model/collector doubles, not a live
MongoDB replica set or actual equipment. No browser visual QA was possible due to
the previously established local preview restrictions. Real MongoDB explain plans,
multi-process failover/load testing, device probes and end-to-end authorized CRUD
still require staging validation. Incident effects are retryable; human action plus
timeline writes are separate Mongo writes, not a multi-document transaction.

Verification result: combined regression suite 75/75 passed; the final Alert Center
backend/frontend subset 25/25 passed after the last detail/timeline changes. Targeted
ESLint completed with zero errors/warnings; backend syntax checks and git diff --check
passed. Final `npm run build:prod` succeeded (2m12s); Vite reports large bundle
warnings for chunks exceeding 500kB. No dependencies were added.

No fabricated CPU/heartbeat, DB connection, export failure, UPS-on-battery (last
transfer reason is not current state), interface-down or security rules were added.
Existing NVR state/email flow is preserved, not merged into this first incident registry.
Disabled/retargeted rules leave existing ACTIVE incidents unchanged: absence of an
evaluation is not recovery. There is no generic administrative closure of active faults.
