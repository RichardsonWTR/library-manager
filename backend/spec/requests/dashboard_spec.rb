require "rails_helper"
require 'support/auth_helpers'

RSpec.describe "Dashboard API", type: :request do
  let!(:member_user) do
    User.create!(
      name: "Alice",
      email: "alice@example.com",
      password: "password123",
      password_confirmation: "password123",
      role: :member
    )
  end

  let!(:librarian_user) do
    User.create!(
      name: "Bob",
      email: "bob@example.com",
      password: "password123",
      password_confirmation: "password123",
      role: :librarian
    )
  end

  let!(:book1) do
    Book.create!(
      title: "Inferno",
      author: "Dan Brown",
      genre: "Thriller",
      isbn: "9780804172264",
      total_copies: 7
    )
  end

  let!(:book2) do
    Book.create!(
      title: "Angels & Demons",
      author: "Dan Brown",
      genre: "Thriller",
      isbn: "9780743493468",
      total_copies: 10
    )
  end

  let!(:book3) do
    Book.create!(
      title: "The Great Gatsby",
      author: "F. Scott Fitzgerald",
      genre: "Classic",
      isbn: "9780743273565",
      total_copies: 5
    )
  end

  let!(:book_due_today) do
    Book.create!(
      title: "Agile Development",
      author: "Kent Beck",
      genre: "Software Engineering",
      isbn: "9780321200686",
      total_copies: 4
    )
  end

  let!(:borrowing1) do
    Borrowing.create!(
      user: member_user,
      book: book1,
      borrowed_at: 15.days.ago,
      returned_at: nil
    ) # overdue
  end
  let!(:borrowing2) do
    Borrowing.create!(
      user: member_user,
      book: book2,
      borrowed_at: 14.days.ago,
      returned_at: nil
    )# due today
  end
  let!(:borrowing3) do
    Borrowing.create!(
      user: librarian_user,
      book: book3,
      borrowed_at: 5.days.ago,
      returned_at: nil
    ) # borrowed recently
  end
  let!(:borrowing4) do
    Borrowing.create!(
      user: member_user,
      book: book_due_today,
      borrowed_at: 14.days.ago,
      returned_at: nil
    ) # due today
  end

  let(:valid_librarian_headers) {
    auth_headers_for(librarian_user)
  }

  let(:valid_member_headers) {
    auth_headers_for(member_user)
  }

  describe "GET /dashboard" do
    context "as librarian" do
      it "returns dashboard data" do
        get "/dashboard", headers: valid_librarian_headers

        expect(response).to have_http_status(:ok)
        json = JSON.parse(response.body)

        expected_json = {
          "total_books" => Book.count,
          "total_borrowed" => Borrowing.where(returned_at: nil).count,
          "books_due_today_count" => 2,
          "members_with_overdue" => [
            {
              "id" => member_user.id,
              "name" => member_user.name,
              "email" => member_user.email,
              "book" => {
                "id" => book1.id,
                "title" => book1.title
              }
            },
            {
              "id" => member_user.id,
              "name" => member_user.name,
              "email" => member_user.email,
              "book" => {
                "id" => book2.id,
                "title" => book2.title
              }
            },
            {
              "id" => member_user.id,
              "name" => member_user.name,
              "email" => member_user.email,
              "book" => {
                "id" => book_due_today.id,
                "title" => book_due_today.title
              }
            }
          ],
          "books_due_today" => [
            {
              "id" => book2.id,
              "title" => book2.title,
              "author" => book2.author
            },
            {
              "id" => book_due_today.id,
              "title" => book_due_today.title,
              "author" => book_due_today.author
            }
          ]
        }
        expect(json).to eq(expected_json)
      end
    end

    context "as non-librarian" do
      it "returns dashboard data" do
        get "/dashboard", headers: valid_member_headers

        expect(response).to have_http_status(:ok)
        json = JSON.parse(response.body)

        expected_json = {
          "user" => {
            "id" => member_user.id,
            "name" => member_user.name,
            "email" => member_user.email
          },
          "borrowed_books" => [
            {
              "id" => book1.id,
              "title" => book1.title,
              "author" => book1.author,
              "borrowed_at" => borrowing1.borrowed_at.as_json,
              "due_date" => (borrowing1.borrowed_at + 14.days).as_json,
              "returned_at" => nil,
              "overdue" => true
            },
            {
              "id" => book2.id,
              "title" => book2.title,
              "author" => book2.author,
              "borrowed_at" => borrowing2.borrowed_at.as_json,
              "due_date" => (borrowing2.borrowed_at + 14.days).as_json,
              "returned_at" => nil,
              "overdue" => false
            },
            {
              "id" => book_due_today.id,
              "title" => book_due_today.title,
              "author" => book_due_today.author,
              "borrowed_at" => borrowing4.borrowed_at.as_json,
              "due_date" => (borrowing4.borrowed_at + 14.days).as_json,
              "returned_at" => nil,
              "overdue" => false
            }
          ]
        }

        expect(json).to eq(expected_json)
      end
    end
  end
end
