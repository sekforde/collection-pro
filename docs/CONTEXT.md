Cursor prompt: Build “Collection Management System” (Next.js + Postgres)

Build a web app called Collection Management System to manage a large corporate art collection programme (Evercore UK HQ). It must support tracking artwork candidates from sourcing → committee approval → acquisition → logistics/installation → documentation and reporting. The system must be governance-friendly (audit trail, approvals, budgets) and operationally usable by a small team.

Tech stack
	•	Next.js 15 App Router + TypeScript
	•	PostgreSQL + Prisma
	•	Tailwind + shadcn/ui components
	•	Auth: NextAuth (email + password or magic link) with role-based access control
	•	File storage: local dev; abstraction for S3/Vercel Blob later
	•	Use server actions or API routes for CRUD; prefer server actions where reasonable
	•	Add seed script with sample data for one project

Core roles & permissions

Roles:
	•	WEA_ADMIN: full access
	•	WEA_CURATOR: manage themes, artwork candidates, shortlists
	•	WEA_OPS: manage logistics, storage, installs, condition reports
	•	CLIENT_COMMITTEE: can view shortlists, comment, approve/reject/hold
	•	CLIENT_FINANCE (optional): view/export spend and invoices; read-only on art

RBAC:
	•	Internal roles can create/edit; committee can only comment + approve/reject/hold on items presented to them.
	•	Audit log every status change and approval action.

Data model (Prisma) — implement these entities
	1.	Project

	•	id, name, clientName, startDate, targetPieceCount, status
	•	retainerMonthly, servicesFee, perPieceFee, bonusPerPiece (store assumptions)

	2.	Floor / Zone / Room

	•	Floor: id, projectId, name (GF, L8, L9, L10, L14, L15), order
	•	Room: id, floorId, name, type (Reception/Client/Exec/Meeting/Office/Corridor/Terrace), tier (1/2/3), maxWidth/maxHeight, notes

	3.	Theme

	•	id, projectId, name, description, tags (string array)

	4.	ArtworkCandidate

	•	id, projectId
	•	artistName, title, year, medium, dimensions (w/h/d), editionInfo
	•	images (store as table ArtworkImage)
	•	narrative/story text
	•	sourceType (ARTIST/GALLERY/AUCTION/DEALER/INTERNAL_RENTAL)
	•	supplierName, supplierUrl, contactEmail (optional)
	•	askingPrice, targetPrice, achievedPrice, currency
	•	benchmarkRetail (optional), benchmarkNotes, benchmarkConfidence (LOW/MED/HIGH)
	•	status (PIPELINE/SHORTLISTED/APPROVED/REJECTED/HOLD/ACQUIRED/INSTALLED)
	•	recommendedRooms (many-to-many with Room)
	•	themes (many-to-many with Theme)
	•	createdByUserId

	5.	Shortlist

	•	id, projectId, name, createdAt, createdByUserId
	•	ShortlistItem: shortlistId, artworkCandidateId, ordering, committeeNotesPrompt

	6.	Approval

	•	id, artworkCandidateId, byUserId, decision (APPROVE/REJECT/HOLD), comment, createdAt

	7.	Acquisition

	•	id, artworkCandidateId
	•	vendorInvoiceRef, poRef, invoicePdfFileId
	•	agreedPrice, VAT (optional), paidDate, paymentStatus (UNPAID/PARTPAID/PAID)
	•	acquisitionStatus (OFFER/NEGOTIATION/APPROVED/INVOICED/PAID/RECEIVED)

	8.	LogisticsTask

	•	id, artworkCandidateId
	•	type (FRAMING/STORAGE/TRANSPORT/INSTALL/DEINSTALL/CONDITION_REPORT)
	•	assignedToUserId, dueDate, status (TODO/IN_PROGRESS/DONE/BLOCKED)
	•	notes

	9.	Installation

	•	id, artworkCandidateId, roomId, installedDate, installerName
	•	installedPhotos (table)
	•	signOffByUserId (optional), signOffDate

	10.	Document

	•	id, projectId, artworkCandidateId (optional)
	•	type (INVOICE/AUTHENTICITY/CONDITION/COPYRIGHT/CARE/OTHER)
	•	fileName, mimeType, storageKey/url, uploadedByUserId, uploadedAt

	11.	AuditLog

	•	id, projectId, entityType, entityId, action, beforeJson, afterJson, byUserId, createdAt

Key screens (MVP)
	1.	Dashboard (per project)

	•	KPIs: # pipeline, # shortlisted, # approved, # acquired, # installed
	•	Budget summary: approved spend, committed spend, paid spend
	•	Progress vs target piece count
	•	“At risk” list: items blocked / overdue tasks / waiting approvals

	2.	Rooms / Floor plan list

	•	list floors and rooms; room detail page shows installed works + recommended works

	3.	Artwork Pipeline

	•	table with filters: status, tier, floor, room, theme, medium, sourceType, price range
	•	artwork detail page with images, narrative, pricing, recommended rooms, theme tags
	•	actions for internal users: shortlist, update pricing, add docs, create logistics tasks
	•	actions for committee: approve/reject/hold + comment (only when in shortlist)

	4.	Shortlists

	•	create shortlist, add/remove/reorder items
	•	“Committee View” mode: clean list with image, summary, recommendation, approve/reject/hold

	5.	Acquisitions

	•	list acquisitions, upload invoice PDFs, track payment status, export CSV

	6.	Logistics & Installations

	•	tasks board (kanban) + calendar view (basic)
	•	installation capture: assign room, upload installed photos, sign-off

	7.	Reports

	•	exportable report pages (CSV/PDF later):
	•	Acquisition register
	•	Installed works by floor/room
	•	Theme coverage
	•	Emerging artists allocation (tagged “Emerging”)

Business rules
	•	Committee members cannot see full pipeline; they can only see items that appear in a shortlist shared with them.
	•	Status transitions should be validated (e.g., cannot “Installed” unless “Acquired”).
	•	Every approval action writes to Approval and AuditLog.
	•	Budget calculations:
	•	approved spend = sum(achievedPrice) where status >= APPROVED
	•	committed spend = sum(agreedPrice) where acquisitionStatus >= APPROVED and paymentStatus != PAID
	•	paid spend = sum(agreedPrice) where paymentStatus == PAID
	•	Provide admin settings for project fees (retainer/services/per-piece/bonus), but do NOT compute invoices—just track assumptions.

Seed data

Create one sample project (“Evercore UK HQ”), 6 floors, sample rooms, 3 themes, 20 artwork candidates in different statuses, one shortlist, a few approvals, a few acquisitions, a few logistics tasks, and 3 installed works.

Quality bar
	•	Clean UI, fast navigation
	•	Strong typing, Zod validation for forms
	•	Server-side authorization checks everywhere
	•	Meaningful empty states and loading states
	•	Use consistent enums and helper utilities for status labels

Deliver:
	•	Prisma schema + migrations
	•	Pages/routes + components
	•	Seed script
	•	README with setup steps

