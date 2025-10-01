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
  end
end
