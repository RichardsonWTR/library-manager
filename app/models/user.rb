class User < ApplicationRecord
    has_secure_password
    validates :name, :email, :password_digest, presence: true

    enum :role, { member: 0, librarian: 1 }, default: :member
end
