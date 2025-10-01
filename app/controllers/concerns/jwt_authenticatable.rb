module JwtAuthenticatable
  extend ActiveSupport::Concern

  included do
    before_action :authenticate_request
    attr_reader :current_user
  end

  private

  def authenticate_request
    header = request.headers["Authorization"]&.split(" ")&.last
    decoded = JsonWebToken.decode(header)

    if decoded && (user = User.find_by(id: decoded[:user_id]))
      @current_user = user
    else
      render json: { errors: "Unauthorized" }, status: :unauthorized
    end
  end

  def authorize_librarian!
    unless current_user&.librarian?
      render json: { error: "Forbidden" }, status: :forbidden
    end
  end
end
