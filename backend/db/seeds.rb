require 'securerandom'

Borrowing.destroy_all
Book.destroy_all
User.destroy_all

# -------------------
# Users
# -------------------
users = [
  { id: 1, name: "Alice Johnson", email: "alice@example.com", password: "GoodMorning@456!", role: 0, jti: SecureRandom.uuid },
  { id: 2, name: "Bob Smith", email: "bob@example.com", password: "GoodMorning@456!", role: 1, jti: SecureRandom.uuid },
  { id: 3, name: "Charlie Davis", email: "charlie@example.com", password: "GoodMorning@456!", role: 0, jti: SecureRandom.uuid },
  { id: 4, name: "Diana Moore", email: "diana@example.com", password: "GoodMorning@456!", role: 0, jti: SecureRandom.uuid },
  { id: 5, name: "Ethan Brown", email: "ethan@example.com", password: "GoodMorning@456!", role: 1, jti: SecureRandom.uuid },
  { id: 6, name: "Fiona White", email: "fiona@example.com", password: "GoodMorning@456!", role: 0, jti: SecureRandom.uuid },
  { id: 7, name: "George Black", email: "george@example.com", password: "GoodMorning@456!", role: 0, jti: SecureRandom.uuid }
]

users.each do |user_data|
  User.create!(user_data)
end

# -------------------
# Books
# -------------------
books = [
  { id: 1, title: "The Great Gatsby", author: "F. Scott Fitzgerald", genre: "Classic", isbn: "9780743273565", total_copies: 5 },
  { id: 2, title: "1984", author: "George Orwell", genre: "Dystopian", isbn: "9780451524935", total_copies: 3 },
  { id: 3, title: "To Kill a Mockingbird", author: "Harper Lee", genre: "Classic", isbn: "9780061120084", total_copies: 4 },
  { id: 4, title: "Moby Dick", author: "Herman Melville", genre: "Adventure", isbn: "9781503280786", total_copies: 2 },
  { id: 5, title: "Pride and Prejudice", author: "Jane Austen", genre: "Romance", isbn: "9781503290563", total_copies: 3 },
  { id: 6, title: "The Hobbit", author: "J.R.R. Tolkien", genre: "Fantasy", isbn: "9780547928227", total_copies: 6 },
  { id: 7, title: "War and Peace", author: "Leo Tolstoy", genre: "Historical", isbn: "9780199232765", total_copies: 2 },
  { id: 8, title: "The Catcher in the Rye", author: "J.D. Salinger", genre: "Classic", isbn: "9780316769488", total_copies: 4 },
  { id: 9, title: "The Lord of the Rings", author: "J.R.R. Tolkien", genre: "Fantasy", isbn: "9780618640157", total_copies: 5 },
  { id: 10, title: "Jane Eyre", author: "Charlotte Bronte", genre: "Romance", isbn: "9780142437209", total_copies: 3 },
  { id: 11, title: "Brave New World", author: "Aldous Huxley", genre: "Dystopian", isbn: "9780060850524", total_copies: 4 },
  { id: 12, title: "Animal Farm", author: "George Orwell", genre: "Dystopian", isbn: "9780451526342", total_copies: 3 },
  { id: 13, title: "Wuthering Heights", author: "Emily Bronte", genre: "Romance", isbn: "9780141439556", total_copies: 2 },
  { id: 14, title: "Frankenstein", author: "Mary Shelley", genre: "Horror", isbn: "9780486282114", total_copies: 3 },
  { id: 15, title: "Dracula", author: "Bram Stoker", genre: "Horror", isbn: "9780141439846", total_copies: 2 },
  { id: 16, title: "The Odyssey", author: "Homer", genre: "Epic", isbn: "9780140268867", total_copies: 3 },
  { id: 17, title: "Hamlet", author: "William Shakespeare", genre: "Drama", isbn: "9780743477123", total_copies: 4 },
  { id: 18, title: "Macbeth", author: "William Shakespeare", genre: "Drama", isbn: "9780743477109", total_copies: 3 },
  { id: 19, title: "The Iliad", author: "Homer", genre: "Epic", isbn: "9780140275360", total_copies: 2 },
  { id: 20, title: "Great Expectations", author: "Charles Dickens", genre: "Classic", isbn: "9780141439563", total_copies: 4 }
]

books.each do |book_data|
  Book.create!(book_data)
end

users = User.all.to_a
books = Book.all.to_a
borrowed_pairs = Set.new

30.times do
  user = users.sample
  book = books.sample
  next if not book.available?

  # skip if this pair already exists
  next if borrowed_pairs.include?([ user.id, book.id ])
  borrowed_pairs << [ user.id, book.id ]

  borrowed_at = rand(60.days.ago.to_time..Time.current)

  # Return rules:
  # - 40% returned within 2 weeks
  # - 30% still borrowed (pending, maybe overdue if > 2 weeks ago)
  # - 30% returned late
  returned_at =
    if rand < 0.4
      rand(borrowed_at..(borrowed_at + 14.days))
    elsif rand < 0.7
      nil # still borrowed
    else
      rand((borrowed_at + 15.days)..Time.current) rescue nil
    end

  Borrowing.create!(
    user: user,
    book: book,
    borrowed_at: borrowed_at,
    returned_at: returned_at
  )
end
puts "Seed data created successfully!"
