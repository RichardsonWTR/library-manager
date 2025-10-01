class Book < ApplicationRecord
    validates :title, :author, :genre, :isbn, :total_copies, presence: true

    has_many :borrowings, dependent: :restrict_with_error

    def self.filter(params)
        books = all
        filters = []

        if params[:title].present?
            filters << arel_table[:title].matches("%#{params[:title]}%")
        end

        if params[:author].present?
            filters << arel_table[:author].matches("%#{params[:author]}%")
        end

        if params[:genre].present?
            filters << arel_table[:genre].matches("%#{params[:genre]}%")
        end

        books = books.where(filters.inject(:and)) if filters.any?
        books
    end

    def available_copies
        total_copies - borrowings.where(returned_at: nil).count
    end

    def available?
        available_copies > 0
    end
end
