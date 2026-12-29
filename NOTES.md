# StrongHaul Frontend Notes

Updated: 2026-12-29

## Completed

- Part 1: equipment type options load from the backend; the owner form requires a custom type for “Other,” and browse/home search can filter by equipment type while keeping legacy labels readable.
- Part 3: owners can upload and delete listing photos; browse cards and detail pages use Cloudinary-delivered images.
- Public equipment browsing and direct phone/WhatsApp contact are connected to backend listing data.

## Remaining work

- Part 2: complete per-listing phone and WhatsApp details, consent capture/withdrawal, and contact actions that use each listing’s consented number.
- Part 4: finish the profile link/menu, name and phone editing, password change, Google-account guidance, reauthentication, and account deletion UX.
- Part 5: replace the Notifications placeholder with owner-only newest-first notifications, unread count, and mark-as-read; show notification emails without exposing passwords or codes.
- Admin dashboard: overview, listing review, support, and safety pages still use placeholder or mock data. Connect them to authenticated admin APIs for moderation, reports, account management, support, alerts, and activity, with loading/error/empty states.

