import { createContext, useContext, useEffect, useReducer } from "react";

const STORAGE_KEY = "readingList";

// pure reducer: computes the next list, no side effects
function reducer (state, action) {
    switch (action.type) {
        case "ADD_BOOK":
            if (state.some((b) => b.id ===action.book.id)) return state;
            return [...state, action.book];
        case "REMOVE_BOOK":
            return state.filter((b) => b.id != action.id);
        case "CLEAR_LIST":
            return [];
        default:
            return state;
    }
}

// lazy init: runs once on mount, reads saved list
function init() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        return saved ? JSON.parse(saved) : [];
    } catch{
        return [];
    }
}
const ReadingListContext = createContext(null);

export function ReadingListProvider({children}) {
    const [books, dispatch] = useReducer(reducer, [], init);

    //side effect here and not in reducer
    useEffect(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
    }, [books]);

    const addBook = (book) => dispatch({type: "ADD_BOOK", book});
    const removeBook = (id) => dispatch({type: "REMOVE_BOOK", id});
    const clearList = () => dispatch({type: "CLEAR_LIST"});

    return (
        <ReadingListContext.Provider value={{books, addBook, removeBook, clearList}}>
            {children}
        </ReadingListContext.Provider>
    );
}

// custom hook so components don't import the context directly..
export function useReadingList() {
    const ctx = useContext(ReadingListContext);
    if (!ctx) throw new Error("UseReadingList must be used inside ReadingListProvider");
    return ctx;
}