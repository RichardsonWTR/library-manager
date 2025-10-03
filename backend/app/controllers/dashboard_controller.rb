class DashboardController < ApplicationController
    include JwtAuthenticatable

    def show
      total_books = Book.count
      total_borrowed = Borrowing.where(returned_at: nil).count
      books_due_today_scope = Borrowing.includes(:book)
                                      .where(returned_at: nil)
                                      .where(borrowed_at: 14.days.ago.all_day)

      books_due_today = books_due_today_scope.map do |b|
        {
          "id" => b.book.id,
          "title" => b.book.title,
          "author" => b.book.author
        }
      end

      overdue_borrowings = Borrowing.includes(:user, :book)
                                    .where(returned_at: nil)
                                    .where("borrowed_at <= ?", 14.days.ago)

      members_with_overdue = overdue_borrowings.map do |b|
        {
          "id" => b.user.id,
          "name" => b.user.name,
          "email" => b.user.email,
          "book" => {
            "id" => b.book.id,
            "title" => b.book.title
          }
        }
      end

      render json: {
        total_books: total_books,
        total_borrowed: total_borrowed,
        books_due_today_count: books_due_today.size,
        members_with_overdue: members_with_overdue,
        books_due_today: books_due_today
      }
    end
end
