require 'rails_helper'

RSpec.describe Borrowing, type: :model do
  let(:member_user) do
    User.create!(
      name: "Alice",
      email: "alice@example.com",
      password: "password123",
      password_confirmation: "password123",
      role: :member
    )
  end

  let(:book) do
    Book.create!(
      title: "Inferno",
      author: "Dan Brown",
      genre: "Thriller",
      isbn: "9780804172264",
      total_copies: 7
    )
  end

  subject do
    described_class.new(
     user: member_user,
     book: book,
     borrowed_at: Time.current,
     returned_at: nil
    )
  end

   describe "validations" do
    it "is valid with valid attributes" do
      expect(subject).to be_valid
    end

    it "is not valid without the user" do
      subject.user = nil
      expect(subject).not_to be_valid
    end

    it "is not valid without the book" do
      subject.book = nil
      expect(subject).not_to be_valid
    end

    it "is not valid without the borrowed_at" do
      subject.borrowed_at = nil
      expect(subject).not_to be_valid
    end

    it "is not valid if returned_at is before borrowed_at" do
      subject.borrowed_at = Time.current
      subject.returned_at = 1.day.ago

      expect(subject).not_to be_valid
      expect(subject.errors[:returned_at]).to include("must be after borrowed_at")
    end

    it "is valid if returned_at is after borrowed_at" do
      subject.borrowed_at = Time.current
      subject.returned_at = 1.day.from_now

      expect(subject).to be_valid
    end

    it "is valid if returned_at is nil" do
      subject.borrowed_at = Time.current
      subject.returned_at = nil

      expect(subject).to be_valid
    end
  end


  it "does not allow the same user to borrow the same book multiple times" do
    Borrowing.create!(user: member_user, book: book, borrowed_at: 1.day.ago)

    duplicate = Borrowing.new(user: member_user, book: book, borrowed_at: Time.current)

    expect(duplicate).not_to be_valid
    expect(duplicate.errors[:base]).to include("User cannot borrow the same book multiple times")
  end
end
