# Library Management System

NestJS + Prisma + PostgreSQL API (React frontend arrives in Week 3).

## Week 2: Complete Backend (CRUD, Validation, Auth)

Everything below is implemented and tested with curl. Postman collection: `docs/postman_collection.json`.

### Endpoints

| Method | Route | Access |
| --- | --- | --- |
| POST | /auth/register | public |
| POST | /auth/login | public, returns a JWT |
| GET | /auth/me | logged in |
| POST, GET, GET :id, PATCH, DELETE | /genres | public |
| GET | /books (genreId, search, page, limit) | public |
| GET | /books/:id | public |
| POST, PATCH, DELETE | /books | LIBRARIAN only |

### api/src/genres/ (genres.controller.ts, genres.service.ts, genres.module.ts)

Full CRUD for Genre. The service uses `PrismaService`, throws `NotFoundException` for unknown ids, and the controller uses `ParseIntPipe` so `/genres/abc` returns 400. The slug is generated on the server from the name.

### api/src/books/dto/create-book.dto.ts

class-validator decorators on every field: `title`, `author` and `isbn` (`@IsString`, `@IsNotEmpty`), `totalCopies` (`@IsInt`, `@Min(1)`, optional) and `genreId` (`@IsInt`, `@Min(1)`). `availableCopies` is not accepted from clients; the service sets it equal to `totalCopies`.

### api/src/books/books.service.ts

`findAll()` builds a Prisma `where` clause from `genreId` and `search` (case-insensitive match on title or author), then applies `skip` and `take`:

```ts
const skip = (page - 1) * limit;
const where: Prisma.BookWhereInput = {};
if (query.genreId !== undefined) where.genreId = query.genreId;
if (query.search?.trim()) {
  const term = query.search.trim();
  where.OR = [
    { title: { contains: term, mode: 'insensitive' } },
    { author: { contains: term, mode: 'insensitive' } },
  ];
}
// findMany with skip/take and count run together with Promise.all
```

The response shape is `{ data, total, page, limit }`.

### api/src/auth/ (auth.controller.ts, auth.service.ts, auth.module.ts)

- `POST /auth/register` hashes the password with bcrypt before saving. The role is never read from the request body, so every new user is a PATRON. A duplicate email returns 409.
- `POST /auth/login` compares with bcrypt and returns `{ access_token }`. Unknown email and wrong password give the same 401.

### api/src/auth/jwt.strategy.ts and jwt-auth.guard.ts

`JwtStrategy` verifies tokens using `JWT_SECRET` (read from `.env`, never committed) and puts `{ id, role }` on `req.user`. `JwtAuthGuard` extends `AuthGuard('jwt')`.

### api/src/auth/roles.decorator.ts and roles.guard.ts

```ts
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
```

`RolesGuard` reads the required roles with `Reflector` and checks `req.user.role` against them. Book create, update and delete use `@UseGuards(JwtAuthGuard, RolesGuard)` with `@Roles(Role.LIBRARIAN)`.

Verified results for `POST /books`: invalid token gives 401, patron token gives 403, librarian token gives 201.

### api/src/main.ts

```ts
app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
app.enableCors();
```

`whitelist` strips fields not declared in a DTO. `transform` converts query strings such as `page=3` into numbers.

## Week 1: Foundations (summary)

Schema is in `api/prisma/schema.prisma` with migrations in `api/prisma/migrations` and a seed of 4 genres and 20 books in `api/prisma/seed.ts`.

- Book references Genre through a `genreId` foreign key (one source of truth, database rejects invalid links, deleting a genre that still has books is blocked).
- `Role` is an enum (PATRON, LIBRARIAN), default PATRON.
- Users store `passwordHash`. `email` and `isbn` are unique.
- `totalCopies` and `availableCopies` are separate so borrowing in Week 5 can change availability without losing the total.

## Setup

    cd api
    npm install
    cp .env.example .env     # fill in DATABASE_URL, DIRECT_URL and JWT_SECRET
    npx prisma migrate deploy
    npx prisma db seed
    npm run start:dev