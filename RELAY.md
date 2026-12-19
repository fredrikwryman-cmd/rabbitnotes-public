# Rabbit Relay

Rabbit Relay is a blind postbox for the Rabbit iOS app. The app encrypts each message end to end before it leaves the phone. The server stores an opaque envelope until the recipient picks it up, then deletes it. The server cannot read the content and does not try to.

## Endpoints

Both endpoints take and return JSON. Every answer carries `Cache-Control: no-store`.

### `POST /api/relay/send`

```json
{ "envelope": { "v": 1, "envelopeID": "...", "recipientID": "<16 hex>", "kind": "text|voice",
  "senderDHPub": "...", "senderSigPub": "...", "ephemeralPub": "...",
  "ciphertext": "...", "signature": "...", "createdAt": 1234567890 } }
```

- `recipientID` must match `^[a-f0-9]{16}$`. All string fields must be non-empty, `kind` is `text` or `voice`, `envelopeID` is at most 128 characters and `createdAt` is a number. Unknown fields are refused.
- The server never inspects `ciphertext`.
- `200 {"ok":true,"envelopeID":"..."}` when stored.
- `400` for a malformed envelope, `413` above 1.5 MiB, `429 {"error":"mailbox_full"}` when the recipient already has 20 envelopes waiting, `503 {"error":"relay_full"}` when the relay as a whole holds 150 MiB.

### `POST /api/relay/fetch`

```json
{ "recipientID": "<16 hex>", "dhPub": "<base64, 32 bytes>", "sigPub": "<base64, 32 bytes>",
  "timestamp": 1234567890, "signature": "<base64 Ed25519, 64 bytes>" }
```

The caller has to prove that the mailbox is theirs:

1. The first 8 bytes of `SHA256(dhPub_raw || sigPub_raw)`, written as 16 hex characters, must equal `recipientID`. Both raw 32-byte keys are concatenated, so the signing key is bound to the ID.
2. `timestamp` (Unix seconds) must be within 120 seconds of the server clock.
3. `signature` must be a valid Ed25519 signature by `sigPub` over the UTF-8 string `rabbit-fetch-v1|<recipientID>|<dhPub>|<timestamp>`, where `dhPub` is the base64 string exactly as sent.

On success the server returns every waiting envelope, oldest first, as `200 {"ok":true,"envelopes":[...]}` and deletes them in the same database statement (burn-on-read). An envelope is handed out once at most. Any failed check returns `401`.

## Limits

| Limit | Value |
|---|---|
| Size per request and per envelope | 1.5 MiB (1,572,864 bytes) |
| Envelopes waiting per recipient | 20, then new ones are refused |
| Total for the whole relay | 150 MiB, then new envelopes are refused with 503 |
| Lifetime | 24 hours |
| Time to deliver one request | 10 seconds |

The relay caps are separate from the notes, so a full relay never stops notes from being created or opened.

## Storage and lifetime

Envelopes are stored in the same PostgreSQL database as the notes, in the table `relay_envelopes`. They survive the server going to sleep or restarting. An envelope older than 24 hours is never handed out and is deleted by the hourly sweep, and every fetch deletes everything for that recipient.

## What is logged

The application logs nothing about the relay apart from the generic line every request gets: method, a route label, status code and a rounded duration. It never logs IP addresses, user agents, recipient IDs, envelope content or sender keys.

The hosting platform (Render) and the network in front of it can keep their own access logs, for example with IP addresses and times. Those logs are outside the application's control.

## What the server can see

The server sees which recipient ID an envelope is addressed to, its size and when it arrives and is picked up. The envelope as sent also contains the sender's public keys. The server does not see message content.
