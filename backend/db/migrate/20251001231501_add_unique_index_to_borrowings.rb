class AddUniqueIndexToBorrowings < ActiveRecord::Migration[8.0]
  def change
      add_index :borrowings, [ :user_id, :book_id ], unique: true, name: "index_unique_borrowings"
  end
end
