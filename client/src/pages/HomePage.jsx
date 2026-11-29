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