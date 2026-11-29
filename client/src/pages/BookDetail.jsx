import { useParams } from "react-router-dom";

export default function BookDetail(){
    const {id} = useParams();
    return <h1>Book {id}</h1>
}