# Library Management System

Full-stack library app. API: NestJS, Prisma, PostgreSQL. Client: React, Vite, React Router.

## Week 3: React Frontend (Catalog, Search, Display)

Patron-facing catalog: browse books in a responsive grid, filter by genre, search by title or author with debounce, and open a detail page for each book. Loading, error and empty states are handled.

Run it (the API must be running on port 3000):

    cd client
    npm install
    npm run dev      # http://localhost:5173

### client/.env

    VITE_API_URL=http://localhost:3000

Read in code as `import.meta.env.VITE_API_URL`. It holds only a public URL, so it is committed on purpose.

### client/src/main.jsx

Wraps the app in the router:

```jsx
<BrowserRouter>
  <App />
</BrowserRouter>
```

### client/src/App.jsx

Defines the routes `/` and `/books/:id`:

```jsx
<Routes>
  <Route path="/" element={<HomePage />} />
  <Route path="/books/:id" element={<BookDetail />} />
</Routes>
```

### client/src/pages/HomePage.jsx

Renders SearchBar, a genre dropdown and BookGrid together. It holds the shared filter state (`search` and `genreId`) so the siblings stay in sync (lifting state up). Genres for the dropdown come from `GET /genres`.

### client/src/components/BookGrid.jsx

Fetches `GET /books` with `genreId` and `search` query params, and handles loading, error and empty states. An `ignore` flag in the effect cleanup stops a slow old request from overwriting a newer one.

```jsx
useEffect(() => {
  let ignore = false;
  const params = new URLSearchParams();
  if (search) params.set('search', search);
  if (genreId) params.set('genreId', genreId);

  fetch(`${API}/books?${params}`)
    .then((res) => {
      if (!res.ok) throw new Error('Failed to load books');
      return res.json();
    })
    .then((json) => { if (!ignore) setBooks(json.data); });

  return () => { ignore = true; };
}, [search, genreId]);
```

Books are rendered with `books.map((b) => <BookCard key={b.id} book={b} />)`.

### client/src/components/BookCard.jsx

Renders one book (title, author, genre name, available copies) as a `Link` to `/books/:id`. The `key` prop is set to the book id where it is mapped in BookGrid.

### client/src/components/SearchBar.jsx

Debounces input: it waits 400 ms after the last keystroke before calling its `onSearch` prop, using `setTimeout` and a cleanup that clears the timer.

```jsx
useEffect(() => {
  const timer = setTimeout(() => onSearch(value), delay);
  return () => clearTimeout(timer);
}, [value, delay, onSearch]);
```

### client/src/pages/BookDetail.jsx

Reads the id with `useParams()` and fetches `GET /books/:id`. Shows loading, error and "Book not found" (404) states, plus a link back to the catalog.

## Week 2: Complete Backend (CRUD, Validation, Auth)

Postman collection: `docs/postman_collection.json`.

| Method | Route | Access |
| --- | --- | --- |
| POST | /auth/register | public |
| POST | /auth/login | public, returns a JWT |
| GET | /auth/me | logged in |
| POST, GET, GET :id, PATCH, DELETE | /genres | public |
| GET | /books (genreId, search, page, limit) | public |
| GET | /books/:id | public |
| POST, PATCH, DELETE | /books | LIBRARIAN only |

- `api/src/genres/`: full CRUD, `NotFoundException` for unknown ids, `ParseIntPipe` on `:id`.
- `api/src/books/dto/create-book.dto.ts`: class-validator decorators on every field. `availableCopies` is not accepted from clients; the service sets it from `totalCopies`.
- `api/src/books/books.service.ts`: `findAll()` builds a Prisma `where` from `genreId` and `search` (case-insensitive on title or author), then applies `skip = (page - 1) * limit` and `take`. Response shape is `{ data, total, page, limit }`.
- `api/src/auth/`: register hashes passwords with bcrypt and never reads a role from the body (new users are PATRON). Login returns `{ access_token }`. `JwtStrategy` verifies tokens with `JWT_SECRET` and sets `req.user`. `JwtAuthGuard` extends `AuthGuard('jwt')`.
- `api/src/auth/roles.decorator.ts` and `roles.guard.ts`: `@Roles()` stores required roles, and `RolesGuard` checks `req.user.role` against them. Book create, update and delete use `@UseGuards(JwtAuthGuard, RolesGuard)` with `@Roles(Role.LIBRARIAN)`.
- `api/src/main.ts`: `app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }))` and `app.enableCors()`.

Verified for `POST /books`: invalid token 401, patron token 403, librarian token 201.

## Week 1: Foundations (summary)

Schema in `api/prisma/schema.prisma`, migrations in `api/prisma/migrations`, seed (4 genres, 20 books) in `api/prisma/seed.ts`.

- Book references Genre by `genreId` foreign key: one source of truth, the database rejects invalid links, and deleting a genre that still has books is blocked.
- `Role` enum (PATRON, LIBRARIAN), default PATRON. Users store `passwordHash`. `email` and `isbn` are unique.
- `totalCopies` and `availableCopies` are separate so borrowing (Week 5) can change availability without losing the total.

## API setup

    cd api
    npm install
    cp .env.example .env     # fill in DATABASE_URL, DIRECT_URL and JWT_SECRET
    npx prisma migrate deploy
    npx prisma db seed
    npm run start:dev