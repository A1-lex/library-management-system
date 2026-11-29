# Library Management System

Full-stack library app. API (api/): NestJS, Prisma, PostgreSQL. Client (client/): React, Vite, React Router.

## Week 3: React frontend (catalog, search, detail)

All of the files below are committed in this repository at exactly these paths. This section is generated directly from the repository files, so the code shown is the real source and is what the app runs.

Features: responsive grid of BookCards, genre filter, debounced live search (title or author), book detail page, and loading, error and empty states.

Run it (the API must be running on port 3000):

    cd client
    npm install
    npm run dev      # http://localhost:5173

### Files committed under client/

```
client/.env
client/.gitignore
client/README.md
client/eslint.config.js
client/index.html
client/package-lock.json
client/package.json
client/public/favicon.svg
client/public/icons.svg
client/src/App.jsx
client/src/components/BookCard.jsx
client/src/components/BookGrid.jsx
client/src/components/SearchBar.jsx
client/src/index.css
client/src/main.jsx
client/src/pages/BookDetail.jsx
client/src/pages/HomePage.jsx
client/vite.config.js
```

### client/src/main.jsx

```jsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)

```

### client/src/App.jsx

```jsx
import { Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage.jsx';
import BookDetail from './pages/BookDetail.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/books/:id" element={<BookDetail />} />
    </Routes>
  );
}
```

### client/src/pages/HomePage.jsx

```jsx
import { useEffect, useState } from 'react';
import BookGrid from '../components/BookGrid.jsx';
import SearchBar from '../components/SearchBar.jsx';

const API = import.meta.env.VITE_API_URL;

export default function HomePage() {
  const [search, setSearch] = useState('');
  const [genreId, setGenreId] = useState('');
  const [genres, setGenres] = useState([]);

  useEffect(() => {
    fetch(`${API}/genres`)
      .then((res) => res.json())
      .then(setGenres)
      .catch(() => setGenres([]));
  }, []);

  return (
    <div>
      <h1>Catalog</h1>
      <SearchBar onSearch={setSearch} />
      <select value={genreId} onChange={(e) => setGenreId(e.target.value)}>
        <option value="">All genres</option>
        {genres.map((g) => (
          <option key={g.id} value={g.id}>
            {g.name}
          </option>
        ))}
      </select>
      <BookGrid search={search} genreId={genreId} />
    </div>
  );
}
```

### client/src/components/BookGrid.jsx

```jsx
import { useEffect, useState } from "react";
import BookCard from "./BookCard.jsx";

const API = import.meta.env.VITE_API_URL;

export default function BookGrid({search = '', genreId = ''}) {
    const [books, setBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() =>{
        // ignore stops an old slow request from overwritting a newer one
        let ignore = false;
        setLoading(true);
        setError(null);

        const params = new URLSearchParams();
        if (search) params.set('search', search);
        if (genreId) params.set('genreId', genreId);

        fetch (`${API}/books?${params}`)
            .then((res) => {
                // checking ok since fetch doesn't throw on 404 or 500
                if (!res.ok) throw new Error ('Failed to load books');
                return res.json();
            })
            .then((json) => {
                if (!ignore) setBooks(json.data);
            })
            .catch((err) => {
                if (!ignore) setError(err.message);
            })
            .finally(() => {
                if (!ignore) setLoading(false);
            });
        
        return() => {
            ignore = true;
        };
    }, [search, genreId]);

    if (loading) return <p>Loading...</p>;
    if (error) return <p>Error: {error}</p>;
    if (books.length === 0) return <p>No books found.</p>;

    return (
        <div className="bookgrid">
            {books.map((b) => (
                <BookCard key={b.id} book={b} />
            ))}
        </div>
    );
}


```

### client/src/components/BookCard.jsx

```jsx
import {Link} from 'react-router-dom';

export default function BookCard({ book }) {
    return(
        <Link to={`/books/${book.id}`} className='book-card'>
            <h3>{book.title}</h3>
            <p>{book.author}</p>
            <p>{book.genre.name}</p>
            <p>
                {book.availableCopies} of {book.totalCopies} available
            </p>
        </Link>
    );
}
```

### client/src/components/SearchBar.jsx

```jsx
import { useEffect, useState } from 'react';

export default function SearchBar({ onSearch, delay = 400 }) {
  const [value, setValue] = useState('');

  useEffect(() => {
    // wait for a pause in typing, then report upward
    const timer = setTimeout(() => onSearch(value), delay);
    // cleanup cancels the previous timer on every keystroke
    return () => clearTimeout(timer);
  }, [value, delay, onSearch]);

  return (
    <input
      type="search"
      placeholder="Search by title or author"
      value={value}
      onChange={(e) => setValue(e.target.value)}
    />
  );
}
```

### client/src/pages/BookDetail.jsx

```jsx
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

const API = import.meta.env.VITE_API_URL;

export default function BookDetail() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError(null);

    fetch(`${API}/books/${id}`)
      .then((res) => {
        if (!res.ok) {
          throw new Error(res.status === 404 ? 'Book not found' : 'Failed to load book');
        }
        return res.json();
      })
      .then((json) => {
        if (!ignore) setBook(json);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [id]);

  if (loading) return <p>Loading...</p>;
  if (error) return <p>Error: {error}</p>;

  return (
    <div>
      <Link to="/">Back to catalog</Link>
      <h1>{book.title}</h1>
      <p>Author: {book.author}</p>
      <p>Genre: {book.genre.name}</p>
      <p>ISBN: {book.isbn}</p>
      <p>
        {book.availableCopies} of {book.totalCopies} copies available
      </p>
    </div>
  );
}
```

### client/.env

```bash
VITE_API_URL=http://localhost:3000

```

## Week 2: backend summary (api/)

- api/src/genres/: full CRUD (genres.controller.ts, genres.service.ts, genres.module.ts)
- api/src/books/: validated DTO (dto/create-book.dto.ts), filtering, search and pagination in books.service.ts, write routes guarded for LIBRARIAN
- api/src/auth/: register and login with bcrypt and JWT (auth.controller.ts, auth.service.ts, auth.module.ts, jwt.strategy.ts, jwt-auth.guard.ts), plus roles.decorator.ts and roles.guard.ts
- api/src/main.ts: ValidationPipe with whitelist and enableCors
- docs/postman_collection.json

## Week 1: schema summary

Schema in api/prisma/schema.prisma, migrations in api/prisma/migrations, seed in api/prisma/seed.ts. Book references Genre by genreId foreign key, Role is an enum (PATRON, LIBRARIAN), users store passwordHash, email and isbn are unique, and totalCopies and availableCopies are separate for the Week 5 borrowing logic.

## API setup

    cd api
    npm install
    cp .env.example .env     # fill in DATABASE_URL, DIRECT_URL and JWT_SECRET
    npx prisma migrate deploy
    npx prisma db seed
    npm run start:dev
