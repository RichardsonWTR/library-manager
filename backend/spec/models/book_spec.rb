require 'rails_helper'

RSpec.describe Book, type: :model do
  subject do
    described_class.new(
      title: "The Da Vinci Code",
      author: "Dan Brown",
      genre: "Thriller",
      isbn: "9780307474278",
      total_copies: 5
    )
  end

  describe "validations" do
    it "is valid with valid attributes" do
      expect(subject).to be_valid
    end

    it "is not valid without a title" do
      subject.title = nil
      expect(subject).not_to be_valid
    end

    it "is not valid without an author" do
      subject.author = nil
      expect(subject).not_to be_valid
    end

    it "is not valid without a genre" do
      subject.genre = nil
      expect(subject).not_to be_valid
    end

    it "is not valid without an isbn" do
      subject.isbn = nil
      expect(subject).not_to be_valid
    end

    it "is not valid without total_copies" do
      subject.total_copies = nil
      expect(subject).not_to be_valid
    end
  end
end
