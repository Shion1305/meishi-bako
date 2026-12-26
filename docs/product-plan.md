# Meishi Bako product plan

**Goal** — Turn a stack of business cards and phone contacts into a private, searchable history of the people you know. A person should be able to run it at home. A team should be able to share a directory without exposing members’ private contacts.

**First useful outcome** — After an event, photograph both sides of a card, check the suggested fields, and record where you met. Months later, search for the event and a topic, find the person even if they have moved companies, and see which card or note supports the result.

Next.js, Go, pnpm, open source and self-hosting are project requirements. The scope, license recommendation, architecture and performance budgets below are proposals. The [README](../README.md) tracks what runs today.

## What to learn from existing open-source projects

| Project and declared license | Useful precedent | Decision for Meishi Bako |
| --- | --- | --- |
| [QardQntac](https://github.com/Occitanie-Open-Source-OCCOS/QardQntac) · MIT | A phone photo flows through extraction, user correction and vCard or CardDAV delivery. | Make review a durable inbox. Users can scan several cards now and correct them on a larger screen later. |
| [Cardflow](https://github.com/siva-sub/cardflow) · AGPL-3.0 | Browser-based offline scanning, photo grouping and archive export. | Benchmark on-device processing on low-memory phones. Start with a local server worker so a tab can close during recognition. |
| [Nextcloud Contacts](https://github.com/nextcloud/contacts) · AGPL-3.0 | Shared address books, device sync and support for vCard 3.0 and 4.0. | Test file exchange against Nextcloud first. Add continuous sync only after defining conflicts and deletions. |
| [Monica](https://github.com/monicahq/monica) · AGPL-3.0 | A self-hostable personal CRM organized around people and their histories. | Let people record meetings and follow-ups independently of the company printed on a card. |

These are workflow references. Build an independent implementation. Review code, fonts, models and training data separately before redistributing any artifact. The distinguishing feature is the history behind each fact. A user can tell who recorded it, where it came from, when it applied and who can see it.

The [commercial product review](competitive-research.md) covers ten adjacent products and explains the priorities for capture, migration and team sharing.

## Product boundaries

- **Individuals** own a personal workspace. They can import, correct, tag, search, export and permanently delete their records. No required cloud account or third-party inference service.
- **Teams** have separate shared workspaces. Publishing a private contact requires a field and image preview. Copy only selected information with an audit event. Private notes and card images stay private by default. Avoid implicit links that reveal a private contact exists.
- **Operators** can install, upgrade, monitor, back up, restore and move the complete collection. Document host access to storage and keys. Application permissions alone cannot protect against a host administrator.
- **Contributors** can run the same synthetic examples, add parsers and test integrations without personal data. Keep the initial release focused on contacts. Sales pipelines, campaigns, public profiles and scraping are out of scope.

## Delivery sequence

| Milestone | Deliverable | Evidence required to move on |
| --- | --- | --- |
| M0 · Foundation | pnpm workspace, responsive Next.js preview, Go HTTP service, versioned contract, CI and Docker Compose. | A clean checkout builds, serves a fictional directory through Go, handles a service outage and passes automated checks. No personal data accepted. |
| M1 · Private directory | Owner bootstrap, sessions, PostgreSQL migrations, private workspace and editable profiles with multiple contact methods, searchable tags and notes, favorites, a company view and a portrait. | Create, edit, find and delete a contact. Restart and restore to a new host. Prove another account cannot see records, counts, search hits, exports or media. |
| M2 · Card inbox | Phone camera and image upload, batch event and date, per-card notes, front and back, local OCR, editable suggestions, original images, duplicate review and manual fallback. | Close the tab mid-scan and resume later. Retrying the same upload cannot create another person. Test a job change and a failed scan. Publish accuracy and latency by language. |
| M3 · Mobile exchange | Installable web app, selected device contacts where supported, vCard and mapped CSV import and export, full archive export. | Round-trip fixtures on Android, iOS and Nextcloud. Dry-run a migration and report skipped fields per record. Reimport without silently duplicating data. Restore images and notes from an archive. |
| M4 · Relationship search | Company history, meeting context, saved searches, reminders and evidence-linked results. | Answer the three questions below with fixture-based tests. Recompute after editing, deleting or revoking access to a source. |
| M5 · Shared directories | Invitations, roles, explicit sharing, audit history, OIDC integration, quotas and operational tooling. | Verify offboarding, retained shared copies and permission changes during queued jobs and exports. Exercise concurrent edits, tenant isolation, bulk imports and recovery at the target scale. |
| M6 · Integrations | CardDAV, scoped API tokens, native mobile clients where device testing shows a gap, optional local semantic search. | Sync concurrent edits and deletions between two devices without silent data loss. Ship each integration independently. |

**Release cuts** — M0 is a development preview. M1–M3 together form the first personal beta. The team release requires M4–M5 and the recovery and load tests below. Keep native mobile work behind an explicit decision about offline capture, background upload and address book permissions.

### First implementation after the foundation

1. Add a migration runner and a test that boots an empty database, upgrades a previous snapshot and restores a backup. Create users, workspaces, memberships and sessions. Bootstrap the first owner once with a local command and disable open registration.
2. Specify the authenticated contact endpoints in OpenAPI. Implement create, read, patch and delete with version checks, stable cursor pagination and permission tests in Go. Make the read-only preview a separate, explicitly selected dataset.
3. Connect a manual entry form, profile and search in Next.js. Cover keyboard navigation, narrow screens, stale edits, empty and error states. Verify a saved person survives a restart. Only then accept private files.

## Design for real contact data

**One person, several sources.** An account signs in. A contact describes a person. A business card is a dated source that can exist before it has a contact. A person who changes jobs keeps their identity, former affiliations and old cards. Preserve display names, alternative spellings, reading and script, without requiring Western first and last names.

| Record | Responsibility |
| --- | --- |
| Workspace, membership | Ownership, role and isolation boundary for every domain record. A personal workspace initially has one owner. |
| Contact, contact method | Preferred display name, aliases, portrait, multiple labeled email addresses, phones, URLs and addresses. Preserve original values separately from search keys. |
| Organization, affiliation | Employer, department, title and effective dates. Support simultaneous roles. |
| Import batch, source, asset | Input origin, source ID, capture time, card sides, original bytes, checksum and derived thumbnails. Contact imports do not require a card. |
| Extraction, field suggestion | Versioned OCR text, bounding boxes, parser version, confidence and the accepted or rejected value. Corrections take precedence over future extraction. |
| Encounter, note, tag, reminder | Where and when people met, participants, user-written context and next action. |
| Audit event | Actor, operation, time and resource identifiers. Keep raw contact data out of operational logs. |

**Capture and review.** Use HTTPS for [camera access](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia) with a file picker if permission is denied. Let the user crop, rotate, pair sides and confirm before upload. Offer [Contact Picker](https://developer.mozilla.org/en-US/docs/Web/API/Contact_Picker_API) only where supported, always with a [vCard](https://www.rfc-editor.org/rfc/rfc6350) fallback. Support v3 and v4, handle folded lines, repeated fields, Unicode and embedded photos, and never fetch an untrusted remote photo automatically.

- Stage the file privately, validate it, then commit source metadata and a job in one database transaction. Garbage-collect abandoned files. Track each item through queued, processing, review and confirmed or discarded. Failed items can retry or enter manual review.
- Scope idempotency keys and checksums to the workspace. Use normalized emails and region-aware phone numbers to propose matches. A shared switchboard or a name alone is insufficient. Show differences before merging, retain source links and support undo.
- Start with [Tesseract](https://github.com/tesseract-ocr/tesseract) and its [English and Japanese models](https://github.com/tesseract-ocr/tessdata_fast) as a local CPU baseline. Benchmark against labeled, consented or synthetic cards with glare, rotation, vertical text and mixed scripts. Compare field accuracy, correction time, peak memory and processing time against manual entry. Replace the engine if it fails the benchmark.

### What “intelligence” means

Start with structured queries and evidence a user can inspect. These are acceptance examples.

| User question | Data and behavior |
| --- | --- |
| Who did I meet in Kyoto last spring who works on packaging? | Intersect encounter date and location with notes, tags and verified fields. Show the matching excerpt and meeting date. |
| Who moved from one company to another? | Compare dated, confirmed affiliations and show the original cards. Distinguish concurrent roles from a confirmed departure. |
| Who can introduce me to this firm? | In a shared workspace, list teammates who recorded a visible meeting with a current employee. Link to that meeting. Do not infer willingness or reveal private contacts. |

Later, evaluate optional local embeddings against a labeled set of queries. Apply permissions before retrieval, cite sources, abstain when unsupported and invalidate derived data on deletion or access changes. Treat OCR text as untrusted content. An inference result cannot change a profile or send a message.

## Architecture and operations

Use a modular Go application with a separately scalable worker. It keeps contact writes and job creation transactional and allows OCR to use its own CPU budget. Split services only when load measurements or isolation requirements justify another deployment boundary.

```mermaid
flowchart LR
  Client[Browser or mobile client] --> Edge[TLS reverse proxy]
  Edge --> Web[Next.js web]
  Edge --> API[Go API]
  Web --> API
  API --> DB[(PostgreSQL)]
  API --> Media[(Private files or S3)]
  Worker[Go worker] --> DB
  Worker --> Media
  Worker --> OCR[Local OCR engine]
```

The diagram describes the target deployment. M0 runs only the web and API processes. In Compose the browser reaches Next.js on loopback and Next.js calls Go over the private network.

- **Web** — Next.js App Router and TypeScript. Use one [pnpm workspace](https://pnpm.io/workspaces) and lockfile. Generate client types from OpenAPI. Keep policy and domain writes in Go. Follow the [Next.js self-hosting guidance](https://nextjs.org/docs/app/guides/self-hosting) for proxy limits and multi-instance caching. Never put private responses in a public cache.
- **API** — Versioned HTTP/JSON, explicit request limits, deadlines, request IDs, typed errors and optimistic concurrency. Keep transport separate from identity, directory, ingestion and search. Future clients use the same contract.
- **Storage** — PostgreSQL for facts, membership, search and job state. Scope foreign keys and indexes by workspace. Pair application checks with [row security](https://www.postgresql.org/docs/current/ddl-rowsecurity.html), transaction-local identity and a non-owner runtime role without bypass privileges. Test connection reuse. Start with indexed exact and prefix search. Measure Japanese tokenization and short queries separately before selecting a dedicated index.
- **Media** — A private volume on one host and an S3-compatible adapter for replicas. Use opaque keys, authorize downloads, strip location metadata from previews, limit bytes and decoded pixels, and isolate decoders. Follow [OWASP upload guidance](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html). Purge originals, derivatives, OCR and search entries on deletion. Document backup expiry.
- **Jobs** — Evaluate [River](https://github.com/riverqueue/river) (MPL-2.0) for transactional enqueueing in PostgreSQL. Keep payloads to identifiers. Recheck access and source versions at execution and commit. Bound retries, expose failed items and limit concurrency per workspace.
- **Access** — Deny by default and [authorize each request](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html), including counts and exports. Use secure, HttpOnly session cookies, CSRF checks, rate limits and session revocation. Scope later [CardDAV](https://www.rfc-editor.org/rfc/rfc6352) credentials to selected books.

### Scale and recovery

These are test targets, not measured capacity. Record the hardware, dataset, indexes, query mix, error rate and p95 latency for each release.

| Environment | Workload to test | Proposed pass criteria |
| --- | --- | --- |
| Personal host | 2 vCPU, 4 GiB memory, 10,000 people, one OCR worker, five concurrent searches | Search API p95 below 300 ms during import. A 100-card batch resumes after restart without lost or duplicated confirmations. |
| Shared deployment | 1 million contacts across 100 workspaces, one with 250,000, 100 reads and 10 writes per second for 30 minutes | First-page search p95 below 500 ms, write p95 below 750 ms, fewer than 0.1% server errors and zero unauthorized results. |
| Recovery drill | Interrupt a worker and restore a database snapshot plus its media manifest on a clean host | Reconcile checksums and counts, recover jobs once logically, rebuild indexes and verify permissions. Target at most 24 hours of data loss and a four-hour restore for the personal tier. |

Budget for images explicitly. One million two-sided cards averaging 1 MB per side require about 2 TB before derivatives, replicas and backups. Monitor request latency, database saturation, storage growth, queue age, OCR failures and correction rates without sending personal data off-host. Scale workers on queue age, API replicas on request saturation and search infrastructure on measured query costs. Keep a documented single-host Compose path.

## Open-source launch

- **License decision before distribution** — Recommend [Apache-2.0](https://opensource.org/license/apache-2.0) for broad adoption and an explicit patent grant. If reciprocal source sharing by modified network deployments is the priority, consider [AGPL-3.0](https://www.gnu.org/licenses/agpl-3.0.en.html#section13). The maintainer must choose. No license has been applied yet.
- Publish a contribution guide, code of conduct, private security reporting route, governance and support policy. Use small issues with acceptance tests and architectural decision records for public API changes. Keep real cards out of issues, telemetry, test data and screenshots.
- Require type checks, lint, API contract checks, Go tests with the race detector, browser tests and container smoke tests. Add migration, isolation, restore and load suites as their milestones arrive.
- For releases, provide versioned multi-architecture images, dependency and model notices, an SBOM, checksums, upgrade and rollback instructions, compatibility notes and a tested backup procedure. Document supported versions and review breaking changes publicly.
