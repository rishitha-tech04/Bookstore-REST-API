
import { useEffect, useState } from 'react'
import './App.css'

function App() {
  const [books, setBooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [price, setPrice] = useState('')

  const API_URL = 'http://127.0.0.1:5000'

  // Get all books
  const fetchBooks = async () => {
    try {
      const response = await fetch(`${API_URL}/books`)

      if (!response.ok) {
        throw new Error('Unable to fetch books')
      }

      const data = await response.json()
      setBooks(data)
      setError('')
    } catch (err) {
      setError('Cannot connect to backend. Please check Flask server.')
    } finally {
      setLoading(false)
    }
  }

  // Add a new book
  const addBook = async (e) => {
    e.preventDefault()

    try {
      const response = await fetch(`${API_URL}/books`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title,
          author,
          price: Number(price),
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to add book')
      }

      setTitle('')
      setAuthor('')
      setPrice('')
      await fetchBooks()

      alert('Book added successfully!')
    } catch (err) {
      alert('Unable to add book.')
    }
  }

  // Update book details
  const updateBook = async (id) => {
    const bookTitle = prompt('Enter new book title:')
    if (!bookTitle) return

    const bookAuthor = prompt('Enter new author name:')
    if (!bookAuthor) return

    const bookPrice = prompt('Enter new price:')
    if (!bookPrice || isNaN(bookPrice) || Number(bookPrice) <= 0) return

    try {
      const response = await fetch(`${API_URL}/books/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: bookTitle,
          author: bookAuthor,
          price: Number(bookPrice),
        }),
      })

      if (!response.ok) {
        throw new Error('Update failed')
      }

      await fetchBooks()
      alert('Book updated successfully!')
    } catch (err) {
      alert('Unable to update book.')
    }
  }

  // Delete a book
  const deleteBook = async (id) => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this book?'
    )

    if (!confirmDelete) return

    try {
      const response = await fetch(`${API_URL}/books/${id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        throw new Error('Delete failed')
      }

      await fetchBooks()
      alert('Book deleted successfully!')
    } catch (err) {
      alert('Unable to delete book.')
    }
  }

  useEffect(() => {
    fetchBooks()
  }, [])

  return (
    <div className="app">
      <h1>📚 My Bookstore</h1>
      <p>Welcome to our Bookstore Application</p>

      <h2>Add a New Book</h2>

      <form onSubmit={addBook}>
        <input
          type="text"
          placeholder="Book Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <input
          type="text"
          placeholder="Author Name"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          required
        />

        <input
          type="number"
          placeholder="Price"
          min="0.01"
          step="0.01"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          required
        />

        <button type="submit">Add Book</button>
      </form>

      <h2>Available Books</h2>

      {loading && <p>Loading books...</p>}
      {error && <p>{error}</p>}

      {!loading && !error && books.length === 0 && (
        <p>No books available.</p>
      )}

      <div className="book-list">
        {books.map((book) => (
          <div className="book-card" key={book.id}>
            <h3>{book.title}</h3>
            <p>Author: {book.author}</p>
            <p>Price: ₹{book.price}</p>
            <p>Book ID: {book.id}</p>

            <button onClick={() => updateBook(book.id)}>
              Edit Book
            </button>

            <button onClick={() => deleteBook(book.id)}>
              Delete Book
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

export default App
