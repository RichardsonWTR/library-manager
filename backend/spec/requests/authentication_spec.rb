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
        expect(json["user"]["role"]).to eq(user.role)
      end

       it "returns a JWT token with the correct attributes" do
        post "/login", params: valid_params, as: :json

        json = JSON.parse(response.body)
        decoded = JsonWebToken.decode(json["token"])

        user.reload

        expect(decoded).to have_key("user_id")
        expect(decoded["user_id"]).to eq(user.id)

        expect(decoded).to have_key("jti")
        expect(decoded["jti"]).not_to be_nil
        expect(decoded["jti"]).to eq(user.jti)

        expect(decoded).to have_key("exp")
      end

      it "saves a new JWT ID in the user field" do
        post "/login", params: valid_params, as: :json

        user.reload

        expect(user.jti).to be_present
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

  describe "DELETE /logout" do
    context "with Authorization header" do
      let(:token) { JsonWebToken.encode(user_id: user.id) }

      it "returns a success message" do
        delete "/logout", headers: { "Authorization" => "Bearer #{token}" }, as: :json

        expect(response).to have_http_status(:ok)
        json = JSON.parse(response.body)
        expect(json["message"]).to eq("Logged out successfully")
      end

      it "invalidates the token by updating the JWT ID" do
        jwt_id = SecureRandom.uuid
        user.update!(jti: jwt_id)
        delete "/logout", headers: { "Authorization" => "Bearer #{token}" }, as: :json

        user.reload
        expect(user.jti).not_to eq(jwt_id)
      end
    end
  end
end
