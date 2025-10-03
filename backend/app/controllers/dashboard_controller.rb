class DashboardController < ApplicationController
    include JwtAuthenticatable

    def show
      total_books = Book.count
      total_borrowed = Borrowing.where(returned_at: nil).count
      books_due_today = Borrowing.where(returned_at: nil)
                                  .where(borrowed_at: 14.days.ago.all_day)
                                  .count
      members_with_overdue = User.joins(:borrowings)
                                  .where(borrowings: { returned_at: nil })
                                  .where("borrowings.borrowed_at <= ?", 14.days.ago)
                                  .distinct
                                  .select(:id, :name, :email)

      render json: {
        total_books: total_books,
        total_borrowed: total_borrowed,
        books_due_today: books_due_today,
        members_with_overdue: members_with_overdue
      }
    end
end
