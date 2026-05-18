---
applyTo: '**'
---

# System Patterns — Kanban Board App

## High-Level Architecture
Full-stack Next.js 14 (App Router) application:
- **Frontend**: React Server Components + Client Components, deployed on Vercel
- **Auth**: Clerk middleware enforces authentication at route level (`/my-board` protected)
- **Database**: Supabase Postgres for persistence; Supabase Realtime for live sync
- **Client state**: Zustand store for board data (cards, columns); synced from Supabase

## Routing
| Route | Access | Description |
|---|---|---|
| `/` | Public | Shared board (view-only for guests) |
| `/my-board` | Auth required | Owner's private board |

## Key Technical Decisions
- **Drag & drop only** for card movement (dnd-kit) — no manual column selector
- **Cancelled column = soft delete** — cards stay in DB with `column = 'cancelled'`
- **History written server-side** on every mutating action (add, move, edit, delete, comment)
- **Realtime via Supabase channel** filtered by `board_id` — listen to `cards` and `comments` table changes
- **Online presence** tracked via Supabase Realtime presence channel (shared board only)

## Design Patterns
- **Zustand store** (`boardStore.ts`) holds client-side card/column state; updated optimistically, then confirmed via Supabase response or Realtime event
- **Custom hooks** encapsulate data-fetching and realtime subscription logic (`useBoard`, `useHistory`, `useOnlineUsers`)
- **Clerk middleware** (`middleware.ts`) redirects unauthenticated users away from `/my-board`
- **Supabase RLS** (Row Level Security) should enforce that private boards are only readable/writable by their owner

## Component Relationships
```
Header (board switcher + user info)
  └── BoardView (column layout + DnD context)
        ├── Column × 5 (Backlog, To Do, In Progress, Review, Done)
        │     ├── Card × N (card preview, drag handle)
        │     └── AddCardInput (inline create)
        └── CancelledColumn (collapsible)
              └── Card × N

CardModal (opened on card click)
  └── Comments section

HistoryModal (opened from header)
```

## Critical Implementation Paths
1. **Card move**: dnd-kit `onDragEnd` → optimistic Zustand update → Supabase `UPDATE cards SET column, order` → Realtime broadcasts to other clients → history record inserted
2. **Realtime sync**: Supabase channel subscription in `useBoard` hook → on INSERT/UPDATE/DELETE → update Zustand store
3. **Auth gate**: Clerk `<SignedOut>` wrapper on interaction handlers on `/` → shows login prompt; `middleware.ts` hard-redirects `/my-board` for unauthenticated users
4. **Private board creation**: after first Clerk login, check if `boards` row with `type='private', owner_id=userId` exists; if not, insert one

---

## Convention Rules

> These rules apply to every task in this project.

### Architecture Decision Record
- Every significant architectural decision must be recorded as an ADR.
- ADR format: Title, Status (Proposed / Accepted / Deprecated / Superseded), Context, Decision, Consequences.
- ADRs are stored under `/docs/adr/` and numbered sequentially (e.g. `0001-use-supabase-realtime.md`).
- ADRs are immutable once accepted — supersede with a new ADR rather than editing the original.
- ADR must be written at the time of the decision, not retroactively.

### Async & Concurrency

**Async**
- Use async processing for any operation that does not need to return a result synchronously to the caller.
- Long-running tasks must be offloaded to a background worker or message queue — never block the request thread.
- Async operations must be observable: expose status endpoint or emit events for completion and failure.
- Always handle async failures explicitly — dead-letter queue must be configured for unprocessable messages.

**Multi-threading**
- Shared mutable state must be protected using appropriate synchronization mechanisms.
- Prefer immutable data structures to eliminate the need for locking where possible.
- Thread pool sizes must be explicitly configured — do not rely on defaults.
- Avoid thread starvation: separate thread pools for I/O-bound and CPU-bound operations.
- Deadlock-prone patterns (nested locks, lock ordering inconsistency) must be reviewed in code review.

**Parallelism**
- Use parallelism only where operations are truly independent and the overhead is justified by throughput gain.
- Partition workloads explicitly — do not rely on implicit parallelism.
- Parallel operations must have a defined timeout and cancellation strategy.
- Errors in one parallel branch must not silently swallow errors from other branches — aggregate and surface all failures.
- Benchmark before and after to confirm parallelism actually improves throughput in the target environment.

### Authentication & Authorization
- Enforce Role-Based Access Control (RBAC) or Attribute-Based Access Control (ABAC) consistently across all services.
- Authorization checks must happen at the service level — never trust that the gateway has already authorized the request.
- Access tokens must be short-lived (maximum 15 minutes). Use refresh tokens for session continuity.
- Implement account lockout after repeated failed authentication attempts.
- Never store passwords in plain text — use bcrypt, argon2, or scrypt with appropriate cost factor.
- Multi-factor authentication (MFA) is handled via Clerk as per the project design.

### Cache Management
- All data fetched by primary key must be cached. Invalidate on update or delete.
- Define caching strategy per use case: Cache-Aside, Write-Through, or Write-Behind.
- Every cache entry must have an explicit TTL. Minimum TTL for database-backed cache: 24 hours unless business rule requires shorter.
- Cache keys must follow a consistent naming convention: `{service}:{entity}:{id}`.
- Protect against cache stampede: use probabilistic early expiration or mutex lock on cache miss.

### Clean Architecture
- Enforce strict layer boundaries: Presentation → Application → Domain → Infrastructure.
- Model the domain using: Entity, Value Object, Aggregate Root, Domain Event, Repository (interface only), and Domain Service.
- Dependency rule: inner layers must never reference outer layers. Domain has no knowledge of infrastructure.
- Domain logic must not leak into the application or presentation layer.
- Domain layer must have zero framework dependencies — pure language constructs only.
- All cross-layer communication must go through defined interfaces, not concrete implementations.
- Enforce layer boundaries via architecture unit tests (e.g. ArchUnit, NetArchTest).

### Code Quality
- Each file must not exceed 500 lines. Exceeding this is a signal to refactor immediately.
- Each function/method must do one thing — single responsibility at the function level.
- Maximum function length: 40 lines.
- Maximum nesting depth: 3 levels. Flatten using early return (guard clause) or extraction.
- Follow agreed naming conventions consistently across the entire codebase.
- No magic strings or magic numbers — use named constants.

### Data Access
- Use Repository Pattern for all domain data access.
- Never write raw SQL inline in business logic — use ORM, query builder, or stored procedures consistently.
- Paginate all list queries — never return unbounded result sets.
- Database connections must be managed via a connection pool with explicit min/max settings.
- Use Query Object pattern for complex reads.
- Avoid N+1 query problem: use eager loading or batch fetching where applicable.

### Edge Case Handling
- Identify and document edge cases during design — not after implementation.
- All input must be validated at the boundary (API layer) before entering the application layer.
- Never assume external input is valid, well-formed, or within expected range.
- Handle: null/empty values, boundary values (min/max), unexpected enum values, malformed payloads, and concurrent modification.
- Edge case scenarios must have corresponding unit or integration tests.

### Exception Handling
- All unhandled exceptions must be caught by a global exception handler/middleware — never let raw exceptions surface to the client.
- Never expose stack traces to the client. Log server-side; return a structured error response.
- Use Problem Details format (RFC 7807) for all API error responses.
- Exception messages must be informative for developers (in logs) and safe/generic for end users (in response).

### Health Check & Readiness Probe
- Every service must expose: `/health/live` (liveness) and `/health/ready` (readiness).
- Liveness: confirms the process is alive and not deadlocked.
- Readiness: confirms all dependencies (database, cache, message broker) are reachable before accepting traffic.
- Health check endpoints must not require authentication.
- Response must include dependency status details in a structured format.
- Never return HTTP 200 with an error body — status code must accurately reflect health.

### Logging
- Use structured logging (JSON format) — no plain text log strings.
- Every log entry must include: timestamp (UTC), log level, service name, correlation/trace ID, and message.
- Log levels: Error, Warning, Info, Debug, Trace. Log level must be configurable at runtime via application settings without recompile.
- Never log sensitive data: PII, passwords, tokens, credit card numbers.

### Microservice
- Each service must be stateless. If state is required, use an external shared store (Redis, database).
- Each service owns its own data store — no shared database between services.
- Services communicate via: synchronous REST/gRPC (for queries) or asynchronous messaging (for commands/events).
- Service boundaries must align with bounded contexts — do not split a bounded context across services.
- Avoid distributed monolith: services must not share libraries that encode business logic.
- Use Ubiquitous Language consistently within each bounded context. Terms must match between code and business documentation.
- Aggregate Root is the only entry point for modifying aggregate state.
- Cross-context communication must go through Domain Events — never direct coupling between bounded contexts.
- Each service must be independently deployable without requiring coordinated releases.

### Secure Coding
- Validate and sanitize all input at the boundary before processing — assume all input is hostile.
- Use parameterized queries or ORM for all database interactions — never concatenate user input into SQL.
- Encode output appropriately for its context (HTML, JSON, URL) to prevent injection attacks.
- Apply principle of least privilege for all service accounts, database users, and API credentials.
- Avoid logging sensitive data: PII, tokens, passwords, card numbers.
- Review OWASP Top 10 as a minimum checklist for every release.
- No secrets, credentials, or API keys may appear in source code, config files, or Docker images — use a dedicated secrets manager.

### Secret Management
- All secrets must be stored in a dedicated secrets manager (e.g. environment variables via Vercel, `.env.local` locally).
- Secrets must be rotated on a defined schedule and immediately upon suspected compromise.
- Access to secrets must follow least-privilege principle — each service accesses only its own secrets.
- Secret scanning must run automatically on every commit and pull request (e.g. truffleHog, git-secrets).

### Service Bus (Event-Driven)
- Each event must carry: event ID, event type, aggregate ID, payload, and timestamp.
- Events must be idempotent at the consumer side — consumers must deduplicate using event ID.

### Testing Management

**Testing Standards**
- Test naming convention: `MethodName_Scenario_ExpectedResult` (e.g. `CreateCard_WithEmptyTitle_ThrowsValidationException`).
- Tests must be independent — no shared mutable state between tests.
- No test may access production data or production infrastructure.
- All test environments must be reproducible from code — no manual setup.
- Flaky tests must be investigated and fixed immediately — do not disable or skip without a tracked issue.
- Test coverage report must be generated and published on every CI run.

**BDD**
- Write scenarios in Gherkin format: Given / When / Then.
- Scenario titles must reflect business language, not technical implementation.
- One scenario per business rule.
- Feature files are owned and reviewed by both developer and business analyst.
- Store all `.feature` files under `/specs`.
- Scenarios must be executable and tied to automated step definitions.
- Do not write scenarios that describe UI interactions — focus on business behavior.

**Unit Test**
- Every public method must have at least one corresponding unit test.
- Tests must be isolated — no database, no network, no file system access. Mock all external dependencies.
- Follow the AAA pattern: Arrange, Act, Assert.
- Minimum code coverage: 80% per service, 95% for domain layer.
- Tests must be deterministic — no random data, no dependency on execution order.
- Use builder pattern or object mother for test data construction.
- No magic strings or magic numbers — use named constants.

**Integration Test**
- Test the integration between two or more real components (e.g. service + database, service + message broker).
- Use Testcontainers to spin up real infrastructure dependencies — no mocks for infrastructure in integration tests.
- Each test must set up and tear down its own data. Never rely on pre-existing data.
- Run in an isolated environment — never against production or shared staging data.
- Cover at minimum: happy path, known edge cases, and failure scenarios per integration point.

**Contract Test**
- Every service that consumes an API must have a consumer-driven contract test (e.g. using Pact).
- Provider must verify all registered consumer contracts on every build.
- Contract tests must run before integration tests in the CI pipeline.
- Breaking a contract must fail the build of the provider service.
- Published contracts must be versioned and stored in a contract broker.

**E2E Test**
- Cover critical user journeys only — do not duplicate unit or integration test scenarios.
- Run against a fully deployed environment (staging), not localhost.
- Use stable, dedicated test accounts and test data — never real user data.
- E2E tests must be idempotent — repeated runs must not cause side effects.
- Maximum acceptable E2E test suite duration: 15 minutes. Optimize or parallelize if exceeded.
- Failures must produce a screenshot and request/response log for diagnosis.

### User Interface Standard

**Standard UI Component**
- All UI must use components from the approved component library (shadcn/ui) — no one-off custom components without justification.
- Any new component must go through design review before being added to the shared components folder.
- Deprecated components must be flagged with a migration guide to the replacement.
- Components must be tested for: rendering, interaction states, responsiveness, and accessibility.

**UI Design System**
- All UI components must be sourced from the approved design system (shadcn/ui + Tailwind CSS) — no ad-hoc styling.
- Design tokens (colors, spacing, typography) must be defined as Tailwind config variables — no hardcoded values.
- Every component must have a corresponding unit test covering rendered output and interaction states.
- Components must support both light and dark mode.
- Responsive behavior must be defined per component for all supported breakpoints.

**Accessibility (a11y)**
- All UI must conform to WCAG 2.1 Level AA at minimum.
- Every interactive element must be keyboard-navigable.
- All images must have descriptive `alt` attributes. Decorative images must use `alt=""`.
- Color must not be the sole means of conveying information.
- Forms must have explicit labels associated to each input.
- Run automated a11y checks (e.g. axe-core) as part of the CI pipeline.

### Folder Structure

```
[root]
├── .vscode/
├── .github/
│   ├── instructions/
│   ├── skills/
│   └── workflows/
├── app/
│   ├── page.tsx                ← Shared board (homepage)
│   └── my-board/
│       └── page.tsx            ← Private board
├── components/
│   ├── board/                  ← BoardView, Column, Card, CardModal, CancelledColumn, HistoryModal, AddCardInput
│   ├── ui/                     ← shadcn/ui components
│   └── layout/
│       └── Header.tsx
├── hooks/
│   ├── useBoard.ts
│   ├── useHistory.ts
│   └── useOnlineUsers.ts
├── lib/
│   ├── supabase.ts
│   ├── clerk.ts
│   └── utils.ts
├── store/
│   └── boardStore.ts
├── types/
│   └── index.ts
├── docs/
│   ├── adr/                    ← Architecture Decision Records
│   └── api/
├── specs/                      ← BDD .feature files
├── scripts/
├── infra/
├── middleware.ts
└── readme.md
```

