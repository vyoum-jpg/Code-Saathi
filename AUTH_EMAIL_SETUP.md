# Code Saathi email authentication setup

The application now supports email/password sign-up, sign-in, confirmation-link handling and resending a confirmation email. Email delivery itself is handled by Supabase Auth, not by the Next.js application. A hosted Supabase project needs custom SMTP to send confirmation mail to ordinary users.

## 1. Enable the email provider

In the Supabase dashboard, open **Authentication → Sign In / Providers → Email**.

- Enable email/password sign-ups.
- Keep **Confirm email** enabled so unverified addresses cannot sign in.

## 2. Configure a real email sender

In **Authentication → SMTP Settings**, enable custom SMTP and enter credentials from an email provider such as Resend, Brevo, Postmark, SendGrid or AWS SES.

Example Resend SMTP settings:

- Host: `smtp.resend.com`
- Port: `465`
- Username: `resend`
- Password: the Resend API key
- Sender address: a `no-reply@` address on a domain verified with Resend

Do not put SMTP credentials in `.env.local`, client code, or Vercel environment variables. These credentials belong in Supabase's SMTP settings. Configure SPF/DKIM for the sending domain and disable email-link tracking/re-writing in the provider.

Supabase's built-in mail service is for testing and restricts delivery to project organization team addresses; it is not the sender for public sign-ups.

## 3. Configure callback URLs

In **Authentication → URL Configuration**:

- Set **Site URL** to the production Code Saathi URL.
- Add `https://YOUR-DOMAIN/auth/callback` to the redirect allow list.
- Add `http://localhost:3000/auth/callback` for local development.
- Add any Vercel preview callback URLs that you actually use.

The app sends the callback URL in `emailRedirectTo`. The confirmation email's default `{{ .ConfirmationURL }}` should be retained, or a custom template should use Supabase's documented confirmation URL/token variables without rewriting the link.

## 4. Test the full flow

1. Register with an address that is not already registered.
2. Confirm that the email arrives (check spam/quarantine too).
3. Open the confirmation link and ensure it returns to `/learn` while signed in.
4. Sign out, then sign in with the same email and password.
5. On an unconfirmed account, use **Resend confirmation email** on the login form.
6. Test password reset separately.

If Supabase reports success but no message arrives, inspect **Supabase → Authentication → Logs** and the email provider's activity/logs. Confirm SMTP host, credentials, sender-domain verification, recipient policy and rate limits.
