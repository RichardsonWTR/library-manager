require 'rails_helper'
require 'support/auth_helpers'

RSpec.describe "/books", type: :request do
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

  # This should return the minimal set of attributes required to create a valid
  # Book. As you add validations to Book, be sure to
  # adjust the attributes here as well.
  let(:valid_attributes) do
    {
      title: "The Da Vinci Code",
      author: "Dan Brown",
      genre: "Thriller",
      isbn: "9780307474278",
      total_copies: 5
    }
  end

  let(:invalid_attributes) do
    {
      title: nil,           # missing title
      author: nil,          # missing author
      genre: nil,           # missing genre
      isbn: nil,            # missing ISBN
      total_copies: -1      # invalid negative number
    }
  end

  # This should return the minimal set of values that should be in the headers
  # in order to pass any filters (e.g. authentication) defined in
  # BooksController, or in your router and rack
  # middleware. Be sure to keep this updated too.
  let(:valid_librarian_headers) {
    auth_headers_for(librarian_user)
  }

   let(:valid_member_headers) {
    auth_headers_for(member_user)
  }

  describe "GET /index" do
    it "renders a successful response" do
      Book.create! valid_attributes
      get books_url, headers: valid_librarian_headers, as: :json
      expect(response).to be_successful
    end
  end

  describe "GET /books with filters" do
    before do
      @book1 = Book.create!(title: "Inferno", author: "Dan Brown", genre: "Thriller", isbn: "9780804172264", total_copies: 7)
      @book2 = Book.create!(title: "Angels & Demons", author: "Dan Brown", genre: "Thriller", isbn: "9780743493468", total_copies: 10)
      @book3 = Book.create!(title: "Dune", author: "Frank Herbert", genre: "Sci-Fi", isbn: "9780441013593", total_copies: 5)
    end

    filters_to_return_one_item = [
      { attribute: :title, value: "Angels & Demons", expected_object: :@book2 },
      { attribute: :author, value: "Frank Herbert", expected_object: :@book3 },
      { attribute: :genre, value: "Sci-Fi", expected_object: :@book3 }
    ]

    filters_to_return_an_empty_list = [
      { attribute: :title, value: "The Power of Habit" },
      { attribute: :author, value: "George Orwell" },
      { attribute: :genre, value: "Romance" }
    ]

    filters_to_return_one_item.each do |filter|
      it "returns the found books matching the given #{filter[:attribute]}" do
        get books_url, params: { filter[:attribute] => filter[:value] }, headers: valid_librarian_headers

        expect(response).to be_successful
        expect(response.content_type).to match(a_string_including("application/json"))

        json = JSON.parse(response.body)
        expected_book = instance_variable_get(filter[:expected_object])

        expect(json).to eq([
          {
            "id" => expected_book.id,
            "title" => expected_book.title,
            "author" => expected_book.author,
            "genre" => expected_book.genre,
            "isbn" => expected_book.isbn,
            "total_copies" => expected_book.total_copies,
            "created_at" => expected_book.created_at.as_json,
            "updated_at" => expected_book.updated_at.as_json
          }
        ])
      end
    end

    filters_to_return_an_empty_list.each do |filter|
      it "returns an empty list if no book is found with the given #{filter[:attribute]}" do
        get books_url, params: { filter[:attribute] => filter[:value] }, headers: valid_librarian_headers

        expect(response).to be_successful
        expect(response.content_type).to match(a_string_including("application/json"))

        json = JSON.parse(response.body)
        expect(json).to eq([])
      end
    end

    it "returns the found books matching multiple criteria" do
        get books_url, params: { author: "Dan Brown", genre: "Thriller" }, headers: valid_librarian_headers

        expect(response).to be_successful
        expect(response.content_type).to match(a_string_including("application/json"))

        json = JSON.parse(response.body)

        expect(json).to eq([
          {
            "id" => @book1.id,
            "title" => @book1.title,
            "author" => @book1.author,
            "genre" => @book1.genre,
            "isbn" => @book1.isbn,
            "total_copies" => @book1.total_copies,
            "created_at" => @book1.created_at.as_json,
            "updated_at" => @book1.updated_at.as_json
          },
          {
            "id" => @book2.id,
            "title" => @book2.title,
            "author" => @book2.author,
            "genre" => @book2.genre,
            "isbn" => @book2.isbn,
            "total_copies" => @book2.total_copies,
            "created_at" => @book2.created_at.as_json,
            "updated_at" => @book2.updated_at.as_json
          }
        ])
      end
  end

  describe "GET /show" do
    it "renders a successful response" do
      book = Book.create! valid_attributes
      get book_url(book), headers: valid_librarian_headers
      expect(response).to be_successful
    end
  end

  describe "POST /create" do
    context "as librarian" do
      context "with valid parameters" do
        it "creates a new Book" do
          expect {
            post books_url,
                params: { book: valid_attributes }, headers: valid_librarian_headers, as: :json
          }.to change(Book, :count).by(1)
        end

        it "renders a JSON response with the new book" do
          post books_url,
              params: { book: valid_attributes }, headers: valid_librarian_headers, as: :json
          expect(response).to have_http_status(:created)
          expect(response.content_type).to match(a_string_including("application/json"))
        end
      end

      context "with invalid parameters" do
        it "does not create a new Book" do
          expect {
            post books_url,
                params: { book: invalid_attributes }, as: :json
          }.to change(Book, :count).by(0)
        end

        it "renders a JSON response with errors for the new book" do
          post books_url,
              params: { book: invalid_attributes }, headers: valid_librarian_headers, as: :json
          expect(response).to have_http_status(:unprocessable_content)
          expect(response.content_type).to match(a_string_including("application/json"))
        end
      end
    end

    context "as member" do
      it "is forbidden" do
        post books_path, params: { book: valid_attributes }, headers: valid_member_headers, as: :json
        expect(response).to have_http_status(:forbidden)
      end
    end
  end

  describe "PATCH /update" do
    context "as librarian" do
      context "with valid parameters" do
        let(:new_attributes) do
          {
            title: "Angels & Demons",
            author: "Dan Brown",
            genre: "Thriller",
            isbn: "9780743493468",
            total_copies: 10
          }
        end

        it "updates the requested book" do
          book = Book.create! valid_attributes
          patch book_url(book),
                params: { book: new_attributes }, headers: valid_librarian_headers, as: :json
          book.reload

          expect(book.title).to eq(new_attributes[:title])
          expect(book.author).to eq(new_attributes[:author])
          expect(book.genre).to eq(new_attributes[:genre])
          expect(book.isbn).to eq(new_attributes[:isbn])
          expect(book.total_copies).to eq(new_attributes[:total_copies])
        end

        it "renders a JSON response with the book" do
          book = Book.create! valid_attributes
          patch book_url(book),
                params: { book: new_attributes }, headers: valid_librarian_headers, as: :json
          expect(response).to have_http_status(:ok)
          expect(response.content_type).to match(a_string_including("application/json"))
        end
      end

      context "with invalid parameters" do
        it "renders a JSON response with errors for the book" do
          book = Book.create! valid_attributes
          patch book_url(book),
                params: { book: invalid_attributes }, headers: valid_librarian_headers, as: :json
          expect(response).to have_http_status(:unprocessable_content)
          expect(response.content_type).to match(a_string_including("application/json"))
        end
      end
    end

    context "as member" do
      it "is forbidden" do
        book = Book.create! valid_attributes
          patch book_url(book),
                params: { book: valid_attributes }, headers: valid_member_headers, as: :json
        expect(response).to have_http_status(:forbidden)
      end
    end
  end

  describe "DELETE /destroy" do
    context "as member" do
      it "destroys the requested book" do
        book = Book.create! valid_attributes
        expect {
          delete book_url(book), headers: valid_librarian_headers, as: :json
        }.to change(Book, :count).by(-1)
      end
    end

    context "as member" do
      it "is forbidden" do
        book = Book.create! valid_attributes
        delete book_url(book), headers: valid_member_headers, as: :json
        expect(response).to have_http_status(:forbidden)
      end
    end
  end
end
