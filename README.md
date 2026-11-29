# VOID CRAFT Community Panel

Minecraft community administration built with React, TanStack Start, PostgreSQL, and Lovable Cloud authentication.

## Build with Lovable

Open your project in the [Lovable editor](https://lovable.dev) and keep building.

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: connect the project to GitHub and every change made in Lovable is committed straight to your repository.
- **Full ownership**: this code is yours. Push to your repository and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
bun install
bun run dev
```

The development server starts on port 8080 in the Lovable environment. For a local checkout, copy `.env.example` to `.env.local` and supply the public project connection settings. Private runtime credentials belong in the hosting platform's secrets, never in source code. Server functions target the edge runtime, rather than a standalone Node.js backend.

## Accounts and Founder setup

Register at `/auth` using an email, password, and Minecraft username. New accounts sign in immediately without email confirmation. Automatic Founder provisioning is paused: an auto-confirmed account does not prove email ownership. The private invitation is retained for separate trusted verification and privileged activation; existing Founder assignments remain unchanged. Ordinary members never receive staff permissions automatically. Minecraft identification is display-only, not proof of account ownership, and never requires a Minecraft or Microsoft password.

Password recovery is public at `/reset-password`. Signed-in password changes require the current password. Authentication hashing and session handling are managed by Cloud Auth.

## Persistent workflows

- Staff: assign registered users to ranks, change ranks, remove staff, and apply individual allow/deny overrides.
- Founder: create and configure ranks, view audit history, and manage all sections.
- Tickets: six support categories, conversation threads, claiming, assigning, closing, reopening, and private staff notes.
- Applications: configurable questions, private review notes, acceptance/rejection, and in-app decision notifications.
- Content: editable categorized rules and announcements; rule ordering is persisted.
- Sanctions: record a Minecraft player, reason and duration; revoke a sanction when appropriate. These records do not execute commands on a Minecraft server.
- Settings: community configuration and application form questions.

Database migrations are in `drizzle/migrations` and are managed/applied through Lovable Cloud. Every table has explicit grants and row-level security. Mutations pass through validated server functions and transactional database functions; server-side permission checks remain authoritative even if the UI is manipulated. The audit log is read-only to app users.

## Testing and deployment

```sh
bun run test -- --maxWorkers=2
```

Publish from Lovable to deploy the frontend and server functions. The committed public `.env` connection settings must remain included for browser builds. Do not expose service credentials. Operational lists currently show the most recent 500 records and 100 audit events. Dashboard activity refreshes every 30 seconds for signed-in accounts; ticket threads refresh every 15 seconds. Online staff means a panel heartbeat within five minutes, not Minecraft server presence.

Before opening registration publicly, review the seeded community rules, configure your server address, and verify the reserved Founder account. Direct Minecraft-server enforcement, external email decision notifications, file attachments, and account ownership verification are not integrated.

## Built with

- TanStack Start
- TypeScript
- React
- Tailwind CSS
