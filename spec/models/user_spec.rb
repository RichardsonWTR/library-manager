require 'rails_helper'

RSpec.describe User, type: :model do
  subject do
    described_class.new(
      name: "Alice",
      email: "alice@example.com",
      password_digest: "password123",
    )
  end

  describe "validations" do
    it "is valid with valid attributes" do
      expect(subject).to be_valid
    end

    it "is not valid without a name" do
      subject.name = nil
      expect(subject).not_to be_valid
    end

    it "is not valid without an email" do
      subject.email = nil
      expect(subject).not_to be_valid
    end

    it "is not valid without a password digest" do
      subject.password_digest = nil
      expect(subject).not_to be_valid
    end
  end
end
