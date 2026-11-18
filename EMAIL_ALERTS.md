# Infrastructure alert email

Administration → Settings → Email Notification (`/settings?tab=email`) is the
single configuration screen. Advanced settings has been removed from navigation;
its old URL redirects here. Existing SMTP records are retained. Saved SMTP
passwords are redacted from dedicated and generic setting responses. A blank
password field preserves the saved value. Email settings can only be changed via
the administrator-only dedicated API.

Delivery defaults to OFF. Configure SMTP host, port, Auto/STARTTLS/TLS, sender/password
and recipients, choose categories and severities, then enable and save. There are
independent switches for Server, UPS, Hub, Switch and NVR, plus recovery messages.
Disabling email does not disable incident monitoring. Dashboard URL is optional;
it supplies a detail link in emails. It must not contain credentials/query/hash.

Auto matches the original port-587 transport: `secure: false`, `requireTLS: false`.
It upgrades to STARTTLS when advertised; servers without STARTTLS can use a
plaintext connection. Certificate validation is retained and advertised TLS
failures are not ignored. STARTTLS explicitly requires the upgrade; TLS connects
securely immediately (typically port 465). Missing legacy security settings use
Auto, except port 465 uses TLS. Already saved STARTTLS selections are preserved:
select Auto and save to restore legacy compatibility for an internal mail server.

The five built-in responsive HTML templates have plain-text alternatives,
escaped device values, severity/recovery colors, device/IP, source, resource/channel,
timestamps in UTC+7 and category-specific investigation guidance. Templates use
actual available incident data, not invented hardware metrics. The preview uses
illustrative data, saved branding and does not send mail.

## Send a sample email / SMTP test

The "Gửi email mẫu · Kiểm tra SMTP" card sends a real, clearly labeled SMTP TEST
email to one explicitly entered recipient. Save SMTP settings first; unsaved
form changes are not used. Choose any of the five device templates and activation
or recovery. Manual tests work even with automatic alerts disabled and on the
development backend, without waiting for cron or creating incidents/outbox rows.

`POST /api/alert-email/test` requires an authenticated admin/staffAdmin and accepts
only `{ to, type, event }`. It uses the same saved SMTP transport/TLS settings as
automatic alerts. A per-process single-flight guard and 30-second cooldown limit
repeated attempts. Failures return safe, actionable error messages without SMTP
responses/passwords. Tests are not retried automatically. Success means SMTP
accepted the message; it does not guarantee inbox delivery. Check spam/mail server
policies if the message is missing. Implementation verification uses mocked SMTP;
no real test message was sent by the coding agent.

Confirmed incident activation and recovery enqueue an `AlertMail` record using a
unique incident/event key. NVR channel transitions enqueue using their persisted
log ID. Repeated incident observations do not send repeated emails. Events
created while disabled are SKIPPED and are not replayed when enabled later.
Queued messages are checked again against current settings before delivery.

The production alert cron drains up to 10 messages per minute (45-second batch
budget), with atomic claims and a two-minute lease. SMTP failures retry with
exponential delay (maximum one hour), stopping after five failed attempts.
States: PENDING, SENDING, SENT, SKIPPED, FAILED. Only error codes are retained;
SMTP responses and credentials are not logged. The read-only admin endpoint
`GET /api/alert-email/deliveries` returns the latest 20 delivery records.
Delivery is at least once: a process crash after SMTP acceptance but before
persisting SENT can cause a duplicate. A stable Message-ID is supplied; this is
not an exactly-once delivery guarantee.

Restart the backend after deploying these files; the new AlertMail schema/index
is loaded automatically. Production must run its alert cron. The development
backend does not run the production delivery cron. No historical incidents are
backfilled. No real email was sent while verifying this implementation.
