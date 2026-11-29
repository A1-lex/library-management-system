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
        <div className="book-grid">
            {books.map((b) => (
                <BookCard key={b.id} book={b} />
            ))}
        </div>
    );
}

