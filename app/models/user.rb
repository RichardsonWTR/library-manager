class User < ApplicationRecord
    has_secure_password
    validates :name, :email, :password_digest, presence: true

    enum :role, { member: 0, librarian: 1 }, default: :member

    has_many :borrowings, dependent: :restrict_with_error
    has_many :borrowed_books, through: :borrowings, source: :book
end
