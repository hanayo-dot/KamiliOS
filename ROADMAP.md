# KamiliOS: Comprehensive Master Implementation Roadmap

> **The Sovereign Political Campaign Operating System for Kenyan Electoral Politics**  
> *Non-partisan, air-gapped, multi-tenant digital command platform built for MCA, MP, Woman Rep, Senator, Governor, and Presidential campaigns.*

---

## 1. Executive Vision & Core Problem Statement

KamiliOS replaces the chaos of uncoordinated WhatsApp groups, inflated phantom field allowances, leaked campaign strategies, and disconnected grassroots teams with a unified, military-grade digital command suite.

### Core Strategic Mandates:
1. **The 30-Second Morning Question:** Deliver instant situational awareness to the candidate every morning: *What is happening across my campaign right now?* (Verified citizen outreach, burning incidents, pending financial sign-offs, upcoming IEBC rallies).
2. **Zero-Leak Guarantee Between Rivals:** Enable competing politicians (e.g., rival gubernatorial or parliamentary contenders) to safely run on the same platform without risk of cross-campaign data leaks, corporate espionage, or unauthorized cross-tenant queries.
3. **Decentralized Ground Reporting, Centralized Command:** Equip ward marshals and polling agents to file field intelligence and mobilization requests, while giving the Campaign Manager and Candidate absolute visibility and approval control.
4. **The Defection "Burn Switch":** In an electoral landscape where coordinators defect overnight, provide instant 1-click revocation of credentials, session tokens, and local cache wipes for compromised personnel.
5. **Kenyan Electoral & Regulatory Compliance:** Built specifically to comply with Kenya's **Data Protection Act (2019)** (enforced by the ODPC) and statutory **Independent Electoral and Boundaries Commission (IEBC)** Campaign Financing audit requirements.

---

## 2. Multi-Tenant Cryptographic Architecture & Air-Gap Guarantees

| Security Layer | Technical Specification | Operational Guarantee |
| :--- | :--- | :--- |
| **Row-Level Security (RLS)** | PostgreSQL kernel-level RLS policies keyed by `tenant_id` | No internal or cross-campaign database query can ever return another candidate's records. |
| **Dedicated Schemas** | Schema-per-tenant partitioning for Gubernatorial and Presidential tiers | Physical and logical separation of sensitive voter records and polling matrices. |
| **KMS Key Rings** | Per-tenant AWS/GCP Key Management Service (KMS) AES-256 GCM encryption | Strategy documents, donor manifests, and financial records are encrypted with candidate-owned keys. |
| **Domain Partitioning** | Dedicated subdomains (`<candidate>.<constituency>.kamiliapp.com`) and custom DNS | Strict browser cookie isolation and Origin separation. |
| **Forensic Audit Vault** | Append-only, tamper-evident audit logs with dynamic watermarking on PDF exports | Every file opened, exported, or modified is permanently logged to an immutable trail. |
| **Defection Burn Switch** | Sub-second JWT blacklisting + Service Worker cache-invalidation signal | Instant removal of access and client-side wipe upon coordinator dismissal or defection. |

---

## 3. Personnel Hierarchy & Granular RBAC Matrix

KamiliOS defines **11 operational roles** divided into three strategic echelons:

```
                          ┌────────────────────────┐
                          │   Candidate (Aspirant) │
                          └───────────┬────────────┘
                                      │
                         ┌────────────┴────────────┐
                         │    Campaign Director    │
                         └────────────┬────────────┘
                                      │
                         ┌────────────┴────────────┐
                         │     Campaign Manager    │
                         └────────────┬────────────┘
               ┌──────────────────────┼──────────────────────┐
               │                      │                      │
   ┌───────────┴───────────┐ ┌────────┴────────┐  ┌──────────┴──────────┐
   │ Regional Coordinator  │ │ Finance Officer │  │ Events Coordinator  │
   └───────────┬───────────┘ └─────────────────┘  └─────────────────────┘
               │                      │                      │
 ┌─────────────┴─────────────┐ ┌──────┴────────┐  ┌──────────┴──────────┐
 │ Constituency Coordinator  │ │ Communications│  │     Admin Staff     │
 └─────────────┬─────────────┘ └───────────────┘  └─────────────────────┘
               │
   ┌───────────┴───────────┐
   │   Ward Coordinator    │
   └───────────┬───────────┘
               │
   ┌───────────┴───────────┐
   │ Field Member / Marshal│
   └───────────────────────┘
```

### Access Control Matrix:

| Operational Module | Candidate / Director | Campaign Manager | Finance Officer | Coordinators (Ward/Const.) | Field Members / Volunteers |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Executive Dashboard & High-Level KPIs** | Full Access | Full Access | Financial Metrics Only | Regional Slices Only | Hidden |
| **Candidate Schedule & Battle Orders** | Full Access / Edit | Full Access / Edit | Read-Only | Read Assigned Events | Read Assigned Events |
| **Approvals Queue (Candidate Sign-Off)** | **Sole Authority** | View / Requisition | Review & Queue | Submit Only | Hidden |
| **Finance Ledgers & Float Balances** | Executive View | Operational View | **Full Control** | Hidden | Hidden |
| **Field Requisitions & Expense Claims** | View & Sign Off | Review & Escalate | Pre-Approval Vet | Submit Requisitions | Submit Expense Receipts |
| **Field Operations Feed & Map** | Consolidated | Consolidated | Hidden | Constituency/Ward Slice | Submit Ward Reports |
| **Incident Escalations** | Critical Clashes | Full Response | Hidden | Report & Triage Local | Report Local Incident |
| **Team Directory & Burn Switch** | Full Control | Full Control | Staff Directory Only | Ward Roster Only | Self Profile Only |
| **IEBC Audit & Compliance Reports** | Sign Off & Export | Assist Reporting | **Generate & Verify** | Hidden | Hidden |
| **Election Day Form 34A Vault & Tally** | Consolidated Tally | Command War Room | Hidden | Constituency Tally | Upload Polling 34A Photos |

---

## 4. Phase-by-Phase Implementation Roadmap

### Phase 1: Core Multi-Tenant Architecture & Executive Center *(Status: COMPLETED)*
- [x] Next.js 15 App Router scaffolding with TypeScript, Tailwind CSS, and Lucide icons.
- [x] Multi-tenant context state engine ([TenantContext.tsx](file:///home/hanayo/KamiliOS/src/context/TenantContext.tsx)) supporting dynamic tenant switching.
- [x] High-conversion SaaS landing page ([LandingPage.tsx](file:///home/hanayo/KamiliOS/src/components/LandingPage.tsx)) detailing security, tiers, and Kenyan value proposition.
- [x] Executive Dashboard ([ExecutiveDashboard.tsx](file:///home/hanayo/KamiliOS/src/components/dashboard/ExecutiveDashboard.tsx)) featuring real-time KPIs:
  - Consolidated citizen reach & attendance totals.
  - Approved vs. pending campaign disbursements.
  - Candidate decisions awaiting immediate sign-off.
  - Active high-priority operational blockers.
  - Administrative sub-county & ward coverage metrics (17/17 sub-counties, 85 wards).
- [x] Core operational modules scaffolded:
  - Field Operations feed with activity categorization.
  - Finance Module with expense submission and M-Pesa/Bank/Float selection.
  - Approvals Center for executive hold/approve actions.
  - Incident Escalation logging (Security, Logistics, Clash, Venue).
  - Teams & Hierarchy directory with interactive Defection "Burn Switch" demo.
  - Realistic Kenyan mock datasets across 3 campaign tiers (Nairobi Governor, Kisumu Central MP, Mombasa Senator).

---

### Phase 2: Intra-Campaign Role-Based Access Control (RBAC) *(Status: COMPLETED)*
- [x] **Role Permissions Engine:**
  - Created centralized permissions map ([src/utils/rbac.ts](file:///home/hanayo/KamiliOS/src/utils/rbac.ts)) defining module-level, field-level, and action-level permissions for all 11 roles.
- [x] **Dynamic Navigation Filtering:**
  - Updated [Sidebar.tsx](file:///home/hanayo/KamiliOS/src/components/dashboard/Sidebar.tsx) to dynamically render only authorized navigation tabs for the active role with auto-redirection on role switch.
  - Restricted Finance, Approvals, and Security Settings from Ward Coordinators, Field Members, and non-treasury roles.
- [x] **Data Slicing & Views per Role:**
  - **Candidate / Director View:** Full executive dashboard, dynamic greetings, direct decision authorization, and treasury overviews.
  - **Finance View:** Full expense ledgers, petty cash float reconciliation, and IEBC statutory export controls.
  - **Field Coordinator & Member View:** Scoped to assigned ward/constituency jurisdiction, personal expense voucher tracking, and field log entry.
- [x] **Action Guardrails & Security:**
  - Candidate-exclusive sign-off authority enforced in [ApprovalsModule.tsx](file:///home/hanayo/KamiliOS/src/components/dashboard/ApprovalsModule.tsx) and [ExecutiveDashboard.tsx](file:///home/hanayo/KamiliOS/src/components/dashboard/ExecutiveDashboard.tsx).
  - Defection "Burn Switch" and operative registration restricted to executive command in [TeamsModule.tsx](file:///home/hanayo/KamiliOS/src/components/dashboard/TeamsModule.tsx).
  - Incident resolution action permissions enforced in [IncidentsModule.tsx](file:///home/hanayo/KamiliOS/src/components/dashboard/IncidentsModule.tsx).

---

### Phase 3: Field Mobility, Offline-First PWA & Geotagging *(Status: COMPLETED)*
- [x] **Progressive Web App (PWA) Configuration:**
  - Standalone PWA manifest ([public/manifest.json](file:///home/hanayo/KamiliOS/public/manifest.json)) and Next.js 15 viewport metadata for mobile war room home-screen installation.
- [x] **Local-First Offline Sync Queue:**
  - Implemented client-side sync queue engine ([src/utils/offlineSync.ts](file:///home/hanayo/KamiliOS/src/utils/offlineSync.ts)) with real-time browser online/offline listeners, automatic queueing, and reactive synchronization.
  - Interactive "Simulate Rural Drop" toggle enabling field operatives and campaign directors to test disconnected village operations.
- [x] **GPS Verification & In-Browser Photo Compression:**
  - Real-time GPS coordinate acquisition ([src/utils/geoAndMedia.ts](file:///home/hanayo/KamiliOS/src/utils/geoAndMedia.ts)) with accuracy radius tagging for anti-fraud rally verification.
  - Client-side canvas photo compression reducing phone camera uploads from 5MB+ to ~100KB to preserve field data bundles on Edge/2G/3G networks.

---

### Phase 4: Kenyan Integrations: M-Pesa B2C & Africa's Talking SMS/USSD *(Status: COMPLETED)*
- [x] **Safaricom M-Pesa Daraja B2C Integration:**
  - Automated B2C disbursement gateway ([src/utils/kenyanGateways.ts](file:///home/hanayo/KamiliOS/src/utils/kenyanGateways.ts)) with Kenyan phone normalization and Safaricom tariff calculations.
  - Interactive 1-click B2C modal in [FinanceModule.tsx](file:///home/hanayo/KamiliOS/src/components/dashboard/FinanceModule.tsx) allowing treasury officers to release candidate-approved funds directly to field wallets with generated M-Pesa transaction codes.
- [x] **Alphanumeric Bulk SMS Broadcast Engine (Africa's Talking):**
  - Integrated war room SMS dispatcher ([src/components/dashboard/CommunicationsModule.tsx](file:///home/hanayo/KamiliOS/src/components/dashboard/CommunicationsModule.tsx)) supporting branded Sender IDs (e.g. `KAMILI_CMD`, `SAKAJA2027`), segment calculation, and real-time carrier cost tracking (KES 0.80/SMS).
- [x] **Feature Phone ("Kabambe") USSD Simulator:**
  - On-screen hardware keypad phone emulator for testing two-way USSD flows (`*384*27#`) enabling offline field agents to check in, report incidents, and submit live polling stream turnouts without smartphones.

---

### Phase 5: IEBC Regulatory Audit Engine & Compliance Returns *(Status: COMPLETED)*
- [x] **IEBC Campaign Financing Act Compliance:**
  - Automated expenditure categorization matching Kenyan statutory audit reporting standards ([src/utils/iebcCompliance.ts](file:///home/hanayo/KamiliOS/src/utils/iebcCompliance.ts)).
  - Real-time statutory spending ceiling gauge tracking safe-harbor legal thresholds across Governor, MP, MCA, and Presidential tiers.
  - Declared political contributions ledger with 20% single-donor cap enforcement and automated flagging of anonymous/prohibited donations (Section 11(3)).
- [x] **One-Click Audit CSV & Cryptographic Certificate:**
  - Full IEBC Form CF-04 statutory export generator with itemized Schedule A (Disbursements) and Schedule B (Donations).
  - Tamper-proof SHA-256 audit stamping for formal gazettement and electoral auditor verification in [IEBCComplianceModule.tsx](file:///home/hanayo/KamiliOS/src/components/dashboard/IEBCComplianceModule.tsx).

---

### Phase 6: Election Day War Room, Parallel Tallying & Form 34A Vault *(Status: COMPLETED)*
- [x] **Polling Station Agent Roster:**
  - Complete mapping of polling streams, assigned agents, and check-in statuses across constituencies in [tallyingEngine.ts](file:///home/hanayo/KamiliOS/src/utils/tallyingEngine.ts) and [ElectionWarRoomModule.tsx](file:///home/hanayo/KamiliOS/src/components/dashboard/ElectionWarRoomModule.tsx).
- [x] **Parallel Vote Tallying System (PVT):**
  - Real-time vote transmission telemetry, leading candidate margins, turnout percentage tracking, and station stream aggregation.
- [x] **Form 34A Photographic Vault:**
  - High-resolution photographic Form 34A preview and certification with SHA-256 integrity hashing, interactive station inspector modal, and agent vote transmission engine.

---

## 5. Commercial Tier Packaging

| Package Tier | Elective Office Match | Pricing (KES / Mo) | Key Quota & Entitlements |
| :--- | :--- | :--- | :--- |
| **Ward Level** | MCA Aspirant | KES 35,000 | Up to 25 agents, daily field reports, mobile expense requests, shared RLS isolation. |
| **Constituency Level** | MP / Woman Representative | KES 95,000 | Up to 150 agents, full ward hierarchy, M-Pesa B2C ready, interactive territory map, custom subdomain. |
| **County / National** | Senator / Governor / Presidential | KES 280,000 | Unlimited personnel, dedicated isolated PostgreSQL schema, client-owned KMS encryption key, Election Day Form 34A Vault, 24/7 War Room Liaison. |

---

## 6. Document Governance

* **Repository Location:** `/home/hanayo/KamiliOS/ROADMAP.md`
* **Version:** 1.0.0 (Master Blueprint)
* **Maintained By:** Lead Campaign Systems Architect & Antigravity AI
* **Review Frequency:** Synchronized on every sprint milestone and phase progression.
