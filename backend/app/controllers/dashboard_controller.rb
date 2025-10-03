class DashboardController < ApplicationController
    include JwtAuthenticatable

    def show
      if current_user.librarian?
        render json: librarian_dashboard
      else
        render json: member_dashboard
      end
    end

    private

    def librarian_dashboard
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

      {
        total_books: total_books,
        total_borrowed: total_borrowed,
        books_due_today_count: books_due_today.size,
        members_with_overdue: members_with_overdue,
        books_due_today: books_due_today
      }
    end

    def member_dashboard
      borrowings = current_user.borrowings.includes(:book)

      borrowed_books = borrowings.map do |b|
        due_date = b.borrowed_at + 14.days
        {
          "id" => b.book.id,
          "title" => b.book.title,
          "author" => b.book.author,
          "borrowed_at" => b.borrowed_at,
          "due_date" => due_date,
          "returned_at" => b.returned_at,
          "overdue" => b.returned_at.nil? && due_date < Date.today
        }
      end

      {
        user: {
          id: current_user.id,
          name: current_user.name,
          email: current_user.email
        },
        borrowed_books: borrowed_books
      }
    end
end
