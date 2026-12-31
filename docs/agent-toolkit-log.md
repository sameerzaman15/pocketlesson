# AWS Agent Toolkit log

This file records how the AWS Agent Toolkit `aws-amplify` skill was installed and used while building PocketLesson.

## Skill install

AWS CLI was installed first (the Agent Toolkit commands ship with AWS CLI 2.43+):

```text
aws-cli/2.44.11 Python/3.14.11 Linux/6.12.120+ exe/x86_64.ubuntu.24
```

Command:

```bash
aws agent-toolkit add-skill --skill-name aws-amplify
```

Output:

```text
Installed aws-amplify (v3) to Cursor — ~/.cursor/skills.
```

Verification:

```bash
aws agent-toolkit list-installed-skills --output json
```

```json
{
  "skills": [
    {
      "agent": "Cursor",
      "name": "aws-amplify",
      "path": "/home/ubuntu/.cursor/skills/aws-amplify/SKILL.md"
    }
  ]
}
```

The skill was then read from the local install at `/home/ubuntu/.cursor/skills/aws-amplify/SKILL.md`, including its Gen 3 references for scaffolding, local run, migrations, grants/RLS, auth, the client SDK, and environment variables.

## How the skill was used

1. **Decide Gen 3 vs Gen 2.** The empty repo had no `amplify.jsonc` or Gen 2 files, so the skill's default applied: Amplify Gen 3 with database and sign-in.
2. **Scaffold.** Created a Next.js app, then ran `aws amplifygen3 local init --type fullstack --app pocketlesson`. That wrote `amplify.jsonc`, `migrations/`, `.secrets/`, installed `@aws-amplifygen3/backend-client-js` and related packages, and set the Next.js adapter build.
3. **Auth config.** Set `backend.auth.appName` to `PocketLesson` and kept `emailAndPassword.enabled: true`, as the skill requires when an auth block is written. Production has its own auth block without localhost origins.
4. **Migrations.** Created `migrations/20261231115714_create_pocketlesson_schema.sql` with `aws amplifygen3 local migration create --description "create pocketlesson schema"`. The file grants each table, enables RLS, and uses `(select auth.uid())` in policies. Membership checks use a `private` schema helper, as the skill describes for shared class rows.
5. **Client SDK.** Browser code uses `createClient` with the URL and publishable key inlined by `next.config.ts`. Server code uses `createServerAuth`, a user-scoped client, and `createServerAdmin` / a `service_role` client only on the server for demo seeding.
6. **Secrets.** `GROQ_API_KEY` stays server-side. Deploy docs use `aws amplifygen3 var set GROQ_API_KEY --secret`. `.secrets/` and `.env*` are gitignored.
7. **Local stack.** Docker was started so `aws amplifygen3 local run` can boot Postgres, auth, and the Data API. The skill says not to install Docker unless asked; the product brief asked for local Postgres via Docker or a mock, so Docker was installed for that local stack.
8. **Deploy.** The app is not deployed from this environment (no AWS credentials). The README documents `aws amplifygen3 deploy` and `aws amplifygen3 deploy --env production` for the account owner.

## Commands run

```bash
aws --version
aws amplifygen3 help
aws agent-toolkit add-skill --skill-name aws-amplify
aws agent-toolkit list-installed-skills --output json
aws amplifygen3 local init --type fullstack --app pocketlesson
aws amplifygen3 local migration create --description "create pocketlesson schema"
aws amplifygen3 local run
aws amplifygen3 local migration apply
aws amplifygen3 local status
```

`local run` pulled and verified the local backend image `1.2.1`, started Postgres/auth/Data API, and applied the schema after the first migration was corrected so helper functions were created after `class_members`. The local stack then served `http://localhost:3001` with publishable key `hpk_v1.local`.
