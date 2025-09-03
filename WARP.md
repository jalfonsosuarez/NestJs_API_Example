# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

Project: Node.js + NestJS 11 API using Prisma (MySQL), JWT auth, Swagger, and Cloudinary uploads.

Key setup
- Requirements: pnpm, Node.js, Docker (for MySQL), Nest CLI (dev convenience)
- Environment: copy .env.template to .env and set PORT, DATABASE_URL, JWT_SECRET, CLOUDINARY_URL, CLOUDINARY_FOLDER
- Database: docker compose up -d to start MySQL and Adminer (localhost:8081)
- Prisma: npx prisma migrate dev --name init to create schema and generate client

Common commands
- Install deps: pnpm i
- Start (dev): pnpm start:dev
- Build: pnpm build
- Start (prod, after build): node dist/main
- Lint: pnpm lint
- Format: pnpm format
- Type-check: pnpm exec tsc -p tsconfig.json

Testing
Jest is configured in package.json with rootDir=src and testRegex=*.spec.ts. The repository currently includes tests/user.controller.test.ts (not *.spec.ts and outside src), so run it explicitly by path.
- All tests: pnpm test
- Watch mode: pnpm test:watch
- Coverage: pnpm test:cov
- Single test file (explicit path): pnpm test -- tests/user.controller.test.ts
- Single test by name: pnpm test -- -t "should call userService.update"

Local services
- DB: docker compose up -d
- Swagger docs: http://localhost:${PORT}/api/docs

Architecture overview
- Entrypoint: src/main.ts
  - Creates Nest app, sets global ValidationPipe (whitelist + forbidNonWhitelisted)
  - Configures Swagger (route: /api/docs, bearer auth)
  - Listens on envs.port
- Configuration: src/config/envs.ts
  - Loads .env, validates via joi; exports envs with port, JWT secret, Cloudinary settings
- App module: src/app.module.ts
  - Imports domain modules: AuthModule, UserModule, ExampleModule, FilesModule
  - Minimal AppController and AppService for root route
- Persistence layer: Prisma (prisma/schema.prisma)
  - MySQL datasource via DATABASE_URL
  - Models: User (roles ADMIN/SUPERUSER/USER), Example with related Skills
- Service pattern: each domain service extends PrismaClient and connects onModuleInit
  - AuthService: login (bcrypt password check), JWT issue/verify (JwtModule with secret from envs)
  - UserService: CRUD, pagination, soft-inactivate, password change; shapes responses via omit/select
  - ExampleService: CRUD with Skills handling (createMany + updates), soft-delete semantics
  - FilesService: Handles Example image upload and persistence of imageUrl
- HTTP layer
  - Auth (src/auth)
    - Routes: PUT /auth/login, GET /auth/verify (guarded)
    - Decorators/guards for token extraction and role protection
  - User (src/user)
    - Secured with @Auth and ValidRoles; endpoints for create, list (active/inactive), get by id/email, update, change password, soft delete
    - Contains a one-time POST /user/firstuser endpoint to bootstrap an admin (remove after use)
  - Example (src/example)
    - Secured CRUD with pagination and filtering by name
  - Files (src/files)
    - POST /files/example/:exampleId with multipart file upload; updates Example.imageUrl
- Adapters (src/adapters)
  - CloudinaryAdapter: upload/delete via CLOUDINARY_URL + CLOUDINARY_FOLDER
  - FileUploadAdapter: thin wrapper to CloudinaryAdapter

Development notes specific to this repo
- Environment validation is strict; missing vars will throw at startup
- Prisma Client is accessed by extending PrismaClient inside services; ensure DB is up before running app/tests
- Swagger is enabled globally with bearer auth; tag groups: Example, Example Auth, Example Image, User
- Jest config targets src/*.spec.ts by default; if adding more tests under tests/, either rename to *.spec.ts inside src or invoke by explicit path as shown above

Quick start
1) cp .env.template .env and fill values
2) pnpm i
3) docker compose up -d
4) npx prisma migrate dev --name init
5) pnpm start:dev
6) Open Swagger at /api/docs and optionally bootstrap first user via POST /user/firstuser, then remove that endpoint from code

