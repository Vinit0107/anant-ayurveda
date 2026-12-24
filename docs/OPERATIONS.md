# Anant Ayurveda operations

## Required Vercel env vars (Production; add Preview copies for testing)
Existing: DATABASE_URL, NEXTAUTH_SECRET, NEXTAUTH_URL.
Required for checkout/forgot-password to work:
- RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, NEXT_PUBLIC_RAZORPAY_KEY_ID (same key id)
- Email via Gmail SMTP (chosen; no custom domain): SMTP_HOST=smtp.gmail.com,
  SMTP_PORT=465, SMTP_USER=<owner Gmail address>, SMTP_PASS=<Gmail App
  Password - create at myaccount.google.com/apppasswords, requires 2-Step
  Verification; never the account password>. MAIL_FROM is optional with
  SMTP (defaults to SMTP_USER; Gmail may rewrite the From to the account).
  Add all of these to Production AND Preview.
- Alternative email provider if a domain is bought later: RESEND_API_KEY +
  MAIL_FROM with a verified sender domain in Resend. SMTP takes precedence
  when both are configured.
- ADMIN_EMAILS=vinitpathak16@gmail.com (optional; this is the default)

## Admin access
Admin requires BOTH: User.role = ADMIN in MongoDB AND email in ADMIN_EMAILS.
Set the owner's role once in MongoDB Atlas (users collection, email
vinitpathak16@gmail.com, role "ADMIN"). Nobody else can open /admin/orders or
/api/admin/* — server-checked on every request, audit-logged, rate-limited login.
Recommended next step: passkey/2FA enrollment for the admin account (not yet
built; do not enable until enrollment + recovery are tested with the owner).

## Order lifecycle (manual delivery, no courier API)
PAYMENT_PENDING -> ORDER_PLACED -> READY_TO_SHIP -> SHIPPED ->
OUT_FOR_DELIVERY -> DELIVERED -> customer feedback.
Also PAYMENT_FAILED, CANCELLED, RETURNED, REFUNDED.
Local orders: deliveryMethod LOCAL, update status manually.
Out-of-area: book parcel manually (e.g. Shiprocket), enter courier, AWB,
tracking URL and note in Admin; customer sees timeline in My Orders.

## Checkout options
Razorpay online payment (UPI/cards/netbanking/wallets) for all orders, free
shipping, no COD fee. Cash on delivery (COD) is available for LOCAL delivery
only (server-enforced: courier + COD is rejected). COD orders start
ORDER_PLACED with paymentStatus COD_PENDING and amountDue = total. Admin marks
"Cash collected" when delivering — required in the same save that marks the
order DELIVERED, audit-logged as COD_CASH_COLLECTED, sets paymentStatus PAID,
amountDue 0, cashCollectedAt. Cancelled/returned unpaid COD becomes COD_VOID
with amountDue 0. COD orders cannot be switched to courier in Admin.
Server prices the cart; client totals ignored.

## Forgot password
Token link by email, 1 hour, single-use, hashed at rest, sessions invalidated
on reset. Needs the Gmail SMTP env vars above; until then the form responds
generically but no email is sent.
