class Book < ApplicationRecord
    validates :title, :author, :genre, :isbn, presence: true
end
