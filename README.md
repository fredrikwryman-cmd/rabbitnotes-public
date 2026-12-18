# Rabbit/Notes

Encrypted one-time notes. The note is encrypted in your browser, the server stores only ciphertext, and the note is deleted the moment it is opened.

Live service: https://rabbitnotes.se · Security model and limitations: https://rabbitnotes.se/sakerhet (English: https://rabbitnotes.se/en/security)

## How it works

1. **Key generation in the browser.** When you create a note, the browser generates a random 256-bit key and a separate random 256-bit revocation secret with `crypto.getRandomValues`.
2. **Encryption in the browser.** The note is encrypted with **AES-256-GCM** (Web Crypto API, 96-bit random IV, 128-bit tag, versioned additional authenticated data). The AES key is derived from the random key with **HKDF-SHA-256**.
3. **Optional password.** If a password is set, it is stretched with **PBKDF2-SHA-256 (600,000 iterations)**, salted from the note key, and mixed into the HKDF input. Without the password the note cannot be decrypted, even with the full link.
4. **The key never reaches the server.** The key travels in the URL fragment (the part after `#`). Browsers do not send the fragment in HTTP requests, so the server never sees it.
5. **The server stores only what it cannot read.** Each note gets a random 128-bit ID. The server stores the ID, the IV, the ciphertext, an expiry time and SHA-256 hashes of the read token and the revocation secret. Never the key, the password or the plaintext.
6. **Atomic read-and-delete.** Opening a note runs a single PostgreSQL statement, `DELETE ... WHERE id = $1 AND read_hash = $2 AND expires_at > now() RETURNING ...`, inside a transaction. The row is returned and removed in the same step, so two simultaneous requests cannot both read it.
7. **Expiry and revocation.** Notes expire automatically and are purged in bounded batches. The sender can revoke an unread note with the revocation link.

## What the server can and cannot see

- **Can see:** that a note exists, its size, when it was created, when it expires, when it is opened or revoked, and the requesting IP address for rate limiting.
- **Cannot see:** the plaintext, the key, the password or the link.

Read the full threat model and the known limitations on the security page before you rely on the service.

## Architecture

- **Server:** Node.js (no framework), `node:http`, a single runtime dependency (`pg`).
- **Database:** PostgreSQL (Neon in production).
- **Client:** TypeScript and Preact, built with Vite. Landing pages are static HTML.
- **Hosting:** Render, behind Cloudflare.
- **Headers:** strict Content Security Policy with `require-trusted-types-for 'script'`, HSTS, COOP, CORP, Referrer-Policy, Permissions-Policy and `frame-ancestors 'none'`. No inline scripts or styles, no third-party scripts, no analytics cookies.

Key files:

| File | Purpose |
| --- | --- |
| `protocol.mjs` | Key derivation, encryption, decryption and link format |
| `client.mjs` | Create, open and revoke flow in the browser |
| `open.mjs` | Atomic read-and-delete transaction |
| `storage.mjs` | Create, revoke and purge |
| `validator.mjs` | Request schemas and size limits |
| `headers.mjs` | Security headers and CSP |
| `limiter.mjs` | Rate limiting |
| `schema.sql` | Database schema |

## Run the tests

Requires Node.js 22 (see `.node-version`).

```sh
npm ci
npm test
```

The tests run against an in-memory stand-in for PostgreSQL, so no database is needed.

To type-check and build the client:

```sh
npm --prefix web ci
npm --prefix web run typecheck
npm --prefix web run build
```

## Running your own instance

The production entry point (`render-main.mjs`) is written for Render with a dedicated Neon PostgreSQL database and refuses to start with any other database host. Self-hosting is not supported yet.

## Reporting a vulnerability

Email security@rabbitnotes.se. Please do not open a public issue for security problems.

## License

Copyright (C) 2026 Rabbit Notes

This program is free software: you can redistribute it and/or modify it under the terms of the GNU Affero General Public License, version 3, as published by the Free Software Foundation. See `LICENSE`.

If you run a modified version of this software as a network service, the AGPL requires you to make your modified source code available to its users.

Fonts are distributed under their own licenses, found in `licenses/`.
