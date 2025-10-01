class AuthenticationController < ApplicationController
  include Authenticable

  skip_before_action :authenticate_request, only: [ :login ]

  # POST /login
  def login
    user = User.find_by(email: params[:email])

    if user&.authenticate(params[:password])
      user.update!(jti: SecureRandom.uuid)
      token = JsonWebToken.encode(user_id: user.id, jti: user.jti)

      render json: {
        token: token,
        user: { id: user.id, name: user.name, email: user.email }
      }, status: :ok
    else
      render json: { errors: "Invalid email or password" }, status: :unauthorized
    end
  end

  # DELETE /logout
  def logout
    # TODO: implement a blocklist until the token isn't expired
    render json: { message: "Logged out successfully" }, status: :ok
  end
end
