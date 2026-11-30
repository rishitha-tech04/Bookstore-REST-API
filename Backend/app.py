
from flask import Flask, request, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS

# Initialize Flask application
app = Flask(__name__)

# Enable frontend-backend communication
CORS(app)

# Database configuration
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///bookstore.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

# Initialize database
db = SQLAlchemy(app)


# Book database model
class Book(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(150), nullable=False)
    author = db.Column(db.String(100), nullable=False)
    price = db.Column(db.Float, nullable=False)


# Home route
@app.route('/')
def home():
    return jsonify({
        "message": "Welcome to Bookstore REST API"
    })


# Get all books
@app.route('/books', methods=['GET'])
def get_books():
    books = Book.query.all()

    return jsonify([
        {
            "id": book.id,
            "title": book.title,
            "author": book.author,
            "price": book.price
        }
        for book in books
    ])


# Get a single book by ID
@app.route('/books/<int:id>', methods=['GET'])
def get_book(id):
    book = Book.query.get(id)

    if book:
        return jsonify({
            "id": book.id,
            "title": book.title,
            "author": book.author,
            "price": book.price
        })

    return jsonify({"message": "Book not found"}), 404


# Create database tables
with app.app_context():
    db.create_all()


# Add a new book
@app.route('/books', methods=['POST'])
def add_book():
    data = request.get_json()

    new_book = Book(
        title=data['title'],
        author=data['author'],
        price=data['price']
    )

    db.session.add(new_book)
    db.session.commit()

    return jsonify({
        "message": "Book added successfully",
        "id": new_book.id
    }), 201


# Update book details
@app.route('/books/<int:id>', methods=['PUT'])
def update_book(id):
    book = Book.query.get(id)

    if book:
        data = request.get_json()

        book.title = data['title']
        book.author = data['author']
        book.price = data['price']

        db.session.commit()

        return jsonify({
            "message": "Book updated successfully"
        })

    return jsonify({"message": "Book not found"}), 404


# Delete a book
@app.route('/books/<int:id>', methods=['DELETE'])
def delete_book(id):
    book = Book.query.get(id)

    if book:
        db.session.delete(book)
        db.session.commit()

        return jsonify({
            "message": "Book deleted successfully"
        })

    return jsonify({"message": "Book not found"}), 404


if __name__ == '__main__':
    app.run(debug=True)
