import BookCard from "../components/BookCard";
import BookGrid from "../components/BookGrid";


export default function HomePage() {
    return (
        <div>
            <h1>Catalog</h1>
            <BookGrid genreId="2"/>
        </div>
    );
}