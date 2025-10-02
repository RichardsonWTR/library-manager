class Borrowing < ApplicationRecord
  belongs_to :user
  belongs_to :book

  validates :borrowed_at, presence: true
  validate :returned_at_after_borrowed_at
  validate :book_must_be_available, on: :create
  validate :user_cannot_borrow_same_book_twice, on: :create

  # Due date is 2 weeks after borrowed_at, only if not returned
  def due_after
    return nil if returned_at.present?
    borrowed_at + 2.weeks
  end

  private

  def returned_at_after_borrowed_at
    return if returned_at.blank?

    if returned_at < borrowed_at
      errors.add(:returned_at, "must be after borrowed_at")
    end
  end

  def book_must_be_available
    errors.add(:book, "is not available") unless book&.available?
  end

  def user_cannot_borrow_same_book_twice
    return unless book_id && user_id

    if Borrowing.where(user_id: user_id, book_id: book_id).exists?
      errors.add(:base, "User cannot borrow the same book multiple times")
    end
  end
end
