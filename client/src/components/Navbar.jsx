import { useReadingList } from "../context/ReadingListContext";
import { Link, useNavigate } from "react-router-dom";

export default function Navbar() {
    const { books } = useReadingList();
    const navigate = useNavigate();
    const token = localStorage.getItem('token');

    const logout = () => {
        localStorage.removeItem('token');
        navigate('/login');
    };

    return (
        <nav className="navbar">
            <Link to="/">Library</Link>
            <span>Reading  ({books.length})</span>
            <Link to= "/book-space">Book a space</Link>
            {token ? (
                <button onClick={logout}>Logout</button>
            ): (
                <Link to = "/login">Login</Link>
            )}
        </nav>
    );
}