import {Link} from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';

export default function BookCard({ book }) {

    const { addBook } = useReadingList();
    const handleAdd = (e) => {
        // stopping the click from also triggering the link navigation
        e.preventDefault();
        e.stopPropagation();
        addBook(book);
    }
    return(
        <Link to={`/books/${book.id}`} className='book-card'>
            <h3>{book.title}</h3>
            <p>{book.author}</p>
            <p>{book.genre.name}</p>
            <p>
                {book.availableCopies} of {book.totalCopies} available
            </p>
            <button onClick={handleAdd}>Add to reading list</button>
        </Link>
    );
}