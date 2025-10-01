require "rails_helper"

RSpec.describe "Authentication", type: :request do
  let!(:user) do
     User.create!(
      name: "Alice",
      email: "alice@example.com",
      password: "password123",
      password_confirmation: "password123"
    )
  end

  describe "POST /login" do
    context "with valid credentials" do
      let(:valid_params) { { email: user.email, password: "password123" } }

      it "returns a JWT token and user info" do
        post "/login", params: valid_params, as: :json

        expect(response).to have_http_status(:ok)
        json = JSON.parse(response.body)
        expect(json["token"]).to be_present
        expect(json["user"]["id"]).to eq(user.id)
        expect(json["user"]["email"]).to eq(user.email)
      end
    end

    context "with invalid credentials" do
      let(:invalid_params) { { email: user.email, password: "wrongpassword" } }

      it "returns an unauthorized error" do
        post "/login", params: invalid_params, as: :json

        expect(response).to have_http_status(:unauthorized)
        json = JSON.parse(response.body)
        expect(json["errors"]).to eq("Invalid email or password")
      end
    end
  end
end
