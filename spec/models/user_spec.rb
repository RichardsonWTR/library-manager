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
  end
end
