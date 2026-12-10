import type { Topic } from '../types';

export const auth: Topic = {
  slug: 'auth',
  title: 'Authentication and authorization',
  blurb: 'Who you are vs what you may do, sessions vs JWTs, cookies, OAuth and OpenID Connect, passwords, MFA and access control.',
  questions: [
    // --- Core ideas ----------------------------------------------------------------
    {
      id: 'auth-authn-authz-1',
      prompt: 'What is the difference between authentication and authorization?',
      options: [
        { text: 'Authentication checks who you are; authorization checks what you are allowed to do', why: 'Correct. Logging in is authentication; "can this user delete this post?" is authorization.' },
        { text: 'They are two words for the same thing', why: 'They are separate steps, and mixing them up causes real security bugs, such as checking that someone is logged in but not that they own the data.' },
        { text: 'Authentication happens on the client; authorization happens on the server', why: 'Both must be enforced on the server. The client can only make the UI nicer.' },
        { text: 'Authorization comes first, then authentication', why: 'You need to know who someone is before you can decide what they may do.' },
      ],
      answer: 0,
      explanation:
        'Authentication (AuthN) proves identity: a password, a passkey, a code from an app, or "Sign in with Google". Authorization (AuthZ) decides access for that identity: roles, permissions, ownership. HTTP mirrors this: `401 Unauthorized` really means "not authenticated" (who are you?), and `403 Forbidden` means "authenticated, but not allowed".',
      sayIt: 'Authentication is proving who you are; authorization is deciding what you may do, and both are enforced on the server.',
      docs: { title: 'MDN: Authentication', url: 'https://developer.mozilla.org/en-US/docs/Glossary/Authentication' },
    },
    {
      id: 'auth-server-check-1',
      prompt: 'The "Delete" button is hidden for users who are not admins. Is the delete feature protected?',
      options: [
        { text: 'No. Anyone can call the API or Server Action directly, so the server must check on every request', why: 'Correct. Hiding UI is a convenience, not a security control.' },
        { text: 'Yes, because users cannot click a button that is not shown to them on the page', why: 'Requests can be sent with DevTools, `curl` or a script, without the UI at all.' },
        { text: 'Yes, as long as the button is also removed from the HTML instead of only hidden with CSS', why: 'The endpoint still exists and accepts requests.' },
        { text: 'Yes, if the admin check also runs in a React effect before the button would be shown', why: 'Client code can be read, changed and skipped by the user.' },
      ],
      answer: 0,
      explanation:
        'A classic bug here is **IDOR** (insecure direct object reference): `DELETE /api/orders/123` checks that the user is logged in, but not that order 123 belongs to them, so changing the ID exposes other people\'s data. Always check ownership or permission for the specific resource, on the server, next to the data access. In Next.js, that means every Server Action, Route Handler and data function, not only Proxy or the page.',
      example: {
        lang: 'ts',
        code: `'use server';

export async function deleteOrder(orderId: string) {
  const user = await requireUser();          // authentication
  const order = await db.order.find(orderId);
  if (order?.userId !== user.id) {           // authorization (ownership)
    throw new Error('Forbidden');
  }
  await db.order.delete(orderId);
}`,
      },
      docs: { title: 'OWASP: Authorization cheat sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html' },
    },
    {
      id: 'auth-rbac-1',
      prompt: 'What is role-based access control (RBAC), and what is a common way to keep it maintainable?',
      options: [
        { text: 'Users get roles that map to permissions, and code checks permissions like `post:delete` in one central place', why: 'Correct. Checking permissions keeps code stable when roles change.' },
        { text: 'Every user gets their own custom code path, so permissions can be tuned for each person', why: 'That does not scale. Roles group users so rules stay manageable.' },
        { text: 'The client decides which role it has and sends it with each request, so the server can trust it', why: 'Never trust a role sent by the client. The server looks it up from the session or a verified token.' },
        { text: 'RBAC means that only admins can log in, while all other users see public pages only', why: 'It is about what each logged-in user may do, not who may log in.' },
      ],
      answer: 0,
      explanation:
        'Spreading `if (user.role === \'admin\')` across the codebase breaks as soon as you add a "moderator" role. Centralize it, for example `can(user, \'post:delete\', post)`. Rules that depend on the resource itself ("editors can edit their own posts") move toward attribute-based access control (ABAC). Follow **least privilege**: give each user and service only the access it needs.',
      docs: { title: 'OWASP: Authorization cheat sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html' },
    },

    // --- Sessions, cookies and tokens ----------------------------------------------
    {
      id: 'auth-session-vs-jwt-1',
      prompt: 'What is the main difference between a server-side session and a stateless token (like a JWT)?',
      options: [
        { text: 'A session keeps the data on the server behind a random ID; a JWT carries the data itself, signed', why: 'Correct. That is the core trade-off: easy revocation vs no database lookup.' },
        { text: 'Sessions are insecure by design, while JWTs are always secure because they are signed', why: 'Both are secure when done right. Each has different failure modes.' },
        { text: 'JWTs must be stored in localStorage, while sessions are the only thing that can use cookies', why: 'A JWT can live in a cookie too. The difference is where the user data lives, not the storage mechanism.' },
        { text: 'Sessions only work with server rendering, while JWTs only work with single-page apps', why: 'Both work with any front end.' },
      ],
      answer: 0,
      explanation:
        '**Sessions**: the cookie holds an unguessable ID; the server looks it up in a database or Redis. Logging someone out everywhere is just deleting the row. Costs: a lookup per request and shared session storage across servers. **Stateless tokens**: no lookup, which suits several services and APIs. But a token stays valid until it expires, so revoking it is hard. That is why access tokens are short-lived. Many apps mix both, for example an encrypted session cookie or a short JWT plus a refresh token.',
      sayIt: 'Sessions keep state on the server so they are easy to revoke; JWTs are self-contained so they scale without lookups but are hard to revoke, so I keep them short-lived.',
      docs: { title: 'OWASP: Session management cheat sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html' },
    },
    {
      id: 'auth-jwt-structure-1',
      prompt: 'A JWT looks like `xxxxx.yyyyy.zzzzz`. Which statement is true?',
      options: [
        { text: 'It is a header, payload and signature; anyone can read the payload, but cannot change it unnoticed', why: 'Correct. A standard signed JWT is encoded, not encrypted.' },
        { text: 'The payload is encrypted, so it is safe to put a password or credit card number inside it', why: 'Base64url is an encoding anyone can reverse. Never put secrets in a signed JWT.' },
        { text: 'The signature encrypts the payload, so only the server that issued it can read the claims', why: 'The signature only proves integrity and origin. The payload stays readable.' },
        { text: 'The three parts are the username, the password and the expiry date, each base64-encoded', why: 'The parts are header (algorithm, type), payload (claims) and signature.' },
      ],
      answer: 0,
      explanation:
        'Standard claims: `sub` (subject, the user ID), `exp` (expiry), `iat` (issued at), `iss` (issuer), `aud` (audience). The example below is a decoded payload. Paste any token into a JWT decoder and you can read it like this, which shows why the payload must not hold secrets. If the contents must be hidden too, you need an encrypted token (JWE), but most apps just keep the payload minimal.',
      example: {
        lang: 'json',
        code: `{
  "sub": "user_123",
  "role": "editor",
  "iat": 1765353600,
  "exp": 1765354500
}`,
      },
      docs: { title: 'jwt.io: Introduction to JSON Web Tokens', url: 'https://www.jwt.io/introduction' },
    },
    {
      id: 'auth-jwt-verify-1',
      prompt: 'An API receives a JWT. What must it do before trusting it?',
      options: [
        { text: 'Verify the signature with the expected key and algorithm, and check claims like `exp`, `iss` and `aud`', why: 'Correct. Only a verified, unexpired token from the right issuer for this audience should be trusted.' },
        { text: 'Decode the payload and read `sub`, since only the real server could have created the token', why: 'Decoding is not verifying. Anyone can create a token with any payload; only the signature proves who issued it.' },
        { text: 'Check that it has three base64 parts separated by dots, which proves it is a real JWT', why: 'A format check proves nothing about who made the token.' },
        { text: 'Ask the browser whether the token is valid, since the browser stored it after login', why: 'The browser is not a trusted party; the server must verify the token itself.' },
      ],
      answer: 0,
      explanation:
        'Use a well-tested library (for example `jose`) and **pin the allowed algorithms**. Classic attacks include tokens with `"alg": "none"` and confusion between symmetric (HS256, shared secret) and asymmetric (RS256/ES256, public/private key) algorithms. With asymmetric keys, only the auth server can sign, and any service can verify with the public key. That is how identity providers publish keys (JWKS).',
      docs: { title: 'RFC 8725: JWT best current practices', url: 'https://datatracker.ietf.org/doc/html/rfc8725' },
    },
    {
      id: 'auth-jwt-revoke-1',
      prompt: 'Your app uses JWT access tokens valid for 7 days. A user\'s laptop is stolen and they click "log out of all devices". What is the problem?',
      options: [
        { text: 'A JWT stays valid until it expires, so the stolen one keeps working; use short-lived tokens or a denylist', why: 'Correct. Long-lived stateless tokens are hard to revoke.' },
        { text: 'There is no problem; deleting the cookie on another device invalidates the token everywhere', why: 'The thief\'s copy is unaffected. The server has no record to delete unless you add one.' },
        { text: 'JWTs cannot have an expiry date at all, so a stolen token keeps working forever, whatever you do afterwards', why: 'They usually do, through the `exp` claim. The issue is that 7 days is far too long for an access token.' },
        { text: 'Changing the user\'s password always invalidates every JWT that was issued to them before', why: 'Only if you build that in, for example with a token version stored in the database and checked on each request.' },
      ],
      answer: 0,
      explanation:
        'Common pattern: a short-lived **access token** (minutes) sent with API calls, plus a long-lived **refresh token** stored server-side, so it can be revoked, and delivered in an `HttpOnly` cookie. The refresh token is **rotated**: each use issues a new one, and reusing an old one signals theft and revokes the whole chain. If you need instant revocation everywhere, a server-side session is simply easier.',
      docs: { title: 'OWASP: JSON Web Token cheat sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_for_Java_Cheat_Sheet.html' },
    },
    {
      id: 'auth-token-storage-1',
      prompt: 'Where is the safest common place in the browser to keep a long-lived auth credential such as a session ID or refresh token?',
      options: [
        { text: 'In an `HttpOnly`, `Secure`, `SameSite` cookie set by the server', why: 'Correct. JavaScript cannot read it, so an XSS bug cannot steal it directly.' },
        { text: 'In localStorage, because it survives page reloads and tabs', why: 'Any script on the page can read localStorage, including injected XSS code and compromised third-party scripts.' },
        { text: 'In a JavaScript global variable that the whole app can read', why: 'It is lost on reload, and still readable by any script on the page.' },
        { text: 'In the URL query string, so every request carries it along', why: 'URLs end up in history, server logs, analytics and `Referer` headers.' },
      ],
      answer: 0,
      explanation:
        'Cookies bring their own risk, CSRF, because the browser attaches them automatically. That is handled with `SameSite` and CSRF tokens for state-changing requests. A common SPA setup keeps the short-lived access token only in memory and the refresh token in an `HttpOnly` cookie. No storage choice fixes XSS itself: if an attacker runs script on your page, they can act as the user while the page is open. Preventing XSS still comes first.',
      docs: { title: 'OWASP: HTML5 security cheat sheet, local storage', url: 'https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html#local-storage' },
    },
    {
      id: 'auth-cookie-basics-1',
      prompt: 'How does a session cookie get from the server to later requests?',
      options: [
        { text: 'The server sends `Set-Cookie`; the browser stores it and adds a `Cookie` header to later matching requests', why: 'Correct. You do not attach it in your JavaScript code. The browser does it.' },
        { text: 'Your JavaScript must read the cookie and add it to every `fetch` call by hand, as a header', why: 'The browser attaches cookies automatically. An `HttpOnly` cookie cannot even be read by JavaScript.' },
        { text: 'Cookies are sent only once, on the login request, and the server remembers the browser after that', why: 'They are sent on every matching request until they expire or are deleted.' },
        { text: 'Cookies are stored on the server, and the browser only stores the domain name they belong to', why: 'The browser stores the cookie; the server only sees it when it is sent back.' },
      ],
      answer: 0,
      explanation:
        'Useful attributes: `Expires`/`Max-Age` (without them the cookie is a "session cookie", deleted when the browser session ends; `Max-Age` wins if both are set), `Domain` and `Path` (scope), `HttpOnly`, `Secure`, `SameSite`. Cookies are limited to about 4 KB each and are sent with every matching request, so keep them small. The `__Host-` name prefix makes the browser require `Secure`, `Path=/` and no `Domain`, which locks the cookie to one exact host.',
      example: {
        lang: 'http',
        code: `HTTP/1.1 200 OK
Set-Cookie: __Host-session=8f3a...; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=604800`,
      },
      docs: { title: 'MDN: Using HTTP cookies', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies' },
    },
    {
      id: 'auth-samesite-1',
      prompt: 'A session cookie has `SameSite=Lax`. When does the browser send it on a request that comes from another site?',
      options: [
        { text: 'On top-level navigations with safe methods, like a link to your site, but not cross-site POSTs or iframes', why: 'Correct. Users arriving from a link stay logged in, while most CSRF tricks are blocked.' },
        { text: 'Never; `Lax` blocks every cross-site request, including a plain link from another site to yours', why: 'That is `Strict`, which also drops the cookie when a user follows a link from another site, so they look logged out on arrival.' },
        { text: 'Always; `Lax` means there are no restrictions on when the browser sends the cookie', why: 'That is closer to `None`, which must also be `Secure`.' },
        { text: 'Only for requests coming from subdomains of your own site, and never for requests from any other site', why: 'SameSite is about which site starts the request, not subdomains as such.' },
      ],
      answer: 0,
      explanation:
        '`Strict`: same-site requests only. `Lax`: also top-level GET navigations from other sites; Chrome uses this when the attribute is missing. `None`: sent in all contexts and requires `Secure`; it is needed for real cross-site uses like embedded widgets or third-party login iframes. For a cross-origin `fetch` to send cookies at all, the client needs `credentials: \'include\'`, and the server must reply with `Access-Control-Allow-Credentials: true` and a specific origin, not `*`.',
      docs: { title: 'MDN: Set-Cookie SameSite', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie#samesitesamesite-value' },
    },
    {
      id: 'auth-session-fixation-1',
      prompt: 'What should happen to the session ID when a user logs in?',
      options: [
        { text: 'Issue a new session ID (and invalidate the old one) at login and on any privilege change', why: 'Correct. This prevents session fixation, where an attacker plants a known session ID before the victim logs in.' },
        { text: 'Keep the same ID across login, so the guest\'s shopping cart is not lost along the way', why: 'Copy the cart data to the new session instead. Reusing the ID is what makes fixation possible.' },
        { text: 'Store the user\'s password in the session, so later requests can verify it again', why: 'Never store passwords in sessions. Store the user ID and what you need to authorize requests.' },
        { text: 'Nothing; a session ID should never change for as long as the browser keeps the cookie', why: 'Rotating them at login is a basic hardening step.' },
      ],
      answer: 0,
      explanation:
        'Other session basics: IDs must be long and random (from a cryptographically secure generator); sessions need an idle timeout and an absolute timeout; logout must delete the session on the server, not just clear the cookie. Most frameworks and auth libraries do all this for you. That is a strong argument for using one instead of writing your own.',
      docs: { title: 'OWASP: Session management cheat sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html' },
    },

    // --- Passwords and login ---------------------------------------------------
    {
      id: 'auth-password-hash-1',
      prompt: 'How should a backend store user passwords?',
      options: [
        { text: 'As a hash from a slow, salted password-hashing algorithm such as Argon2id or bcrypt', why: 'Correct. Slow hashing with a unique salt per user makes leaked hashes very expensive to crack.' },
        { text: 'Encrypted with AES, so that support staff can recover them when users forget', why: 'Anything that can be decrypted can be leaked together with the key. Passwords should never be recoverable; offer a reset instead.' },
        { text: 'Hashed once with SHA-256, which is a secure and very fast hashing algorithm', why: 'Fast hashes let attackers try billions of guesses per second, and without a salt identical passwords give identical hashes.' },
        { text: 'In plain text, inside a database table that only the backend is allowed to read', why: 'Any leak, backup mistake or insider would expose every password, and people reuse passwords across sites.' },
      ],
      answer: 0,
      explanation:
        'A salt is random data stored with each hash, so identical passwords hash differently and precomputed tables (rainbow tables) do not work. A work factor or cost keeps hashing deliberately slow. To check a login, hash the attempt with the stored salt and compare. Modern advice also covers checking new passwords against known-breached lists, allowing long passphrases, and not forcing regular password changes for no reason.',
      sayIt: 'Passwords are never encrypted or stored; I hash them with a slow, salted algorithm like Argon2 or bcrypt, usually through a proven auth library.',
      docs: { title: 'OWASP: Password storage cheat sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html' },
    },
    {
      id: 'auth-login-errors-1',
      prompt: 'Which login behaviour is best for security?',
      options: [
        { text: 'One generic message ("Invalid email or password"), plus rate limiting after repeated failures', why: 'Correct. Attackers cannot tell which emails have accounts, and brute force is slowed down.' },
        { text: '"No account with this email" or "Wrong password", so users know exactly what to fix', why: 'That tells attackers which emails are registered (account enumeration), which helps phishing and credential stuffing.' },
        { text: 'Unlimited attempts with no delays, because rate limiting annoys and locks out real users', why: 'Without limits, automated password guessing and credential stuffing become easy.' },
        { text: 'Showing the correct password after three failed attempts, so users are not locked out', why: 'That would hand the account to anyone who types three wrong guesses.' },
      ],
      answer: 0,
      explanation:
        '**Credential stuffing** means trying username/password pairs leaked from other sites, which works because people reuse passwords. Defences: rate limiting per IP and per account, CAPTCHAs after suspicious activity, breached-password checks and MFA. Keep "forgot password" generic too ("If that email exists, we sent a link"). Reset links must be single-use and short-lived.',
      docs: { title: 'OWASP: Authentication cheat sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html' },
    },
    {
      id: 'auth-mfa-1',
      prompt: 'Which form of multi-factor authentication resists phishing best?',
      options: [
        { text: 'Passkeys or security keys (WebAuthn), because they only sign in to the real site\'s domain', why: 'Correct. A fake look-alike site cannot use a passkey registered for the real domain.' },
        { text: 'SMS codes, because each code is sent to a phone that only the real user has in their hand', why: 'Better than nothing, but codes can be phished on fake sites and stolen with SIM swapping.' },
        { text: 'Security questions such as "what was the name of your first pet?"', why: 'They are a second thing you know, not a separate factor, and the answers are often public or guessable.' },
        { text: 'A second password that the user has to enter after the first one', why: 'Two passwords are still one factor type (something you know).' },
      ],
      answer: 0,
      explanation:
        'The factors are something you **know** (password), something you **have** (phone, security key) and something you **are** (fingerprint, face). Authenticator-app codes (TOTP) are better than SMS but can still be typed into a phishing page. **Passkeys** use public-key cryptography: the private key stays on the device, unlocked with biometrics or a PIN, and the server only stores a public key, so there is no password to leak.',
      docs: { title: 'OWASP: Multifactor authentication cheat sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Multifactor_Authentication_Cheat_Sheet.html' },
    },

    // --- OAuth and OpenID Connect -------------------------------------------------
    {
      id: 'auth-oauth-oidc-1',
      prompt: 'What is the difference between OAuth 2.0 and OpenID Connect (OIDC)?',
      options: [
        { text: 'OAuth 2.0 lets an app access an API on a user\'s behalf; OIDC adds identity, so the app learns who they are', why: 'Correct. "Sign in with Google" is OIDC; "let this app read my Google Calendar" is OAuth.' },
        { text: 'They are competing standards that solve the same problem, so you pick one or the other', why: 'OIDC is built on top of OAuth 2.0 and uses the same flows.' },
        { text: 'OAuth is only for logging users in, while OIDC is for giving other apps access to a user\'s API data', why: 'It is the other way round: OAuth was designed for API access, and OIDC adds login.' },
        { text: 'OIDC is a newer version of OAuth that replaces passwords with one-time SMS codes', why: 'OIDC lets a trusted identity provider authenticate the user. How that provider checks the user is up to it.' },
      ],
      answer: 0,
      explanation:
        'OAuth gives the app an **access token** to call an API with limited permissions (scopes), without ever seeing the user\'s password. OIDC adds an **ID token** (a JWT) with claims about the user (`sub`, `email`, `name`) and a standard `openid` scope. Your app then usually creates its own session for that user. Libraries such as Auth.js or Better Auth, or providers like Clerk and Auth0, handle these flows.',
      sayIt: 'OAuth is about granting an app access to an API; OpenID Connect builds on it to tell the app who the user is, which is what "Sign in with Google" uses.',
      docs: { title: 'OpenID Foundation: How OpenID Connect works', url: 'https://openid.net/developers/how-connect-works/' },
    },
    {
      id: 'auth-oauth-pkce-1',
      prompt: 'Which OAuth flow is recommended for single-page apps and mobile apps today?',
      options: [
        { text: 'Authorization Code flow with PKCE', why: 'Correct. PKCE protects the code exchange for clients that cannot keep a secret, and current best practice recommends it for all clients.' },
        { text: 'Implicit flow, which returns the access token in the URL fragment', why: 'It is deprecated: tokens in URLs leak through history and logs, and there is no protection for the exchange.' },
        { text: 'Resource Owner Password flow, where the app collects the user\'s Google password', why: 'The whole point of OAuth is that apps never see the user\'s password for the provider. This flow is deprecated.' },
        { text: 'Embed the client secret in the JavaScript bundle', why: 'Anything in a bundle is public, so it is no longer a secret.' },
      ],
      answer: 0,
      explanation:
        'Flow in short: the app creates a random `code_verifier` and sends its hash (the `code_challenge`) while redirecting the user to the provider. The provider redirects back with a one-time **authorization code**. The app swaps that code plus the original verifier for tokens. An attacker who intercepts the code cannot use it without the verifier. Also check the `state` parameter to prevent CSRF on the redirect. A backend-for-frontend (BFF), such as a Next.js server, can do the exchange server-side and give the browser only an `HttpOnly` session cookie.',
      docs: { title: 'OAuth.net: PKCE', url: 'https://oauth.net/2/pkce/' },
    },

    // --- Next.js specifics -----------------------------------------------------
    {
      id: 'auth-nextjs-dal-1',
      prompt: 'In a Next.js app, where should authorization checks live so they cannot be bypassed?',
      options: [
        { text: 'In a data access layer every read and mutation goes through, plus in every Server Action and Route Handler', why: 'Correct. Checks next to the data protect it no matter which page, action or endpoint reaches it.' },
        { text: 'Only in `proxy.ts`, since it runs before every request and can block anything that is not allowed', why: 'The docs say Proxy should not be a full session management or authorization solution. Checks there are optimistic.' },
        { text: 'Only in the root layout, because every page in the app is rendered inside it', why: 'Layouts do not re-render on every navigation, and Server Actions and Route Handlers do not go through them.' },
        { text: 'In Client Components, using the session that a context provider makes available to them', why: 'Client checks only shape the UI. They do not protect data.' },
      ],
      answer: 0,
      explanation:
        'A common pattern is a `verifySession()` helper (wrapped in `React.cache` so it runs once per request) that reads and validates the session cookie and returns the user, or redirects. Data functions call it and check permissions before returning data, and return only the fields the UI needs (DTOs), so secrets like password hashes never reach Client Components. Remember that Server Actions are public POST endpoints: re-check auth inside each one.',
      example: {
        lang: 'ts',
        code: `import 'server-only';
import { cache } from 'react';

export const verifySession = cache(async () => {
  const session = await decrypt((await cookies()).get('session')?.value);
  if (!session?.userId) redirect('/login');
  return { userId: session.userId, role: session.role };
});`,
      },
      docs: { title: 'Next.js docs: Authentication', url: 'https://nextjs.org/docs/app/guides/authentication' },
    },
  ],
};
