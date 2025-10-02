class BorrowingsController < ApplicationController
  include JwtAuthenticatable

  before_action :set_borrowing, only: %i[ show update destroy ]
  before_action :authorize_librarian!, only: %i[ update destroy ]

  # GET /borrowings
  def index
    @borrowings = Borrowing.all

    render json: @borrowings.map { |b| borrowing_with_due_after_as_json(b) }
  end

  # GET /borrowings/1
  def show
    render json: borrowing_with_due_after_as_json(@borrowing)
  end

  # POST /borrowings
  def create
    @borrowing = Borrowing.new(borrowing_params)

    if @borrowing.save
      render json: @borrowing, status: :created, location: @borrowing
    else
      render json: @borrowing.errors, status: :unprocessable_content
    end
  end

  # PATCH/PUT /borrowings/1
  def update
    if @borrowing.update(update_borrowing_params)
      render json: @borrowing
    else
      render json: @borrowing.errors, status: :unprocessable_content
    end
  end

  # DELETE /borrowings/1
  def destroy
    @borrowing.destroy!
  end

  private
    # Use callbacks to share common setup or constraints between actions.
    def set_borrowing
      @borrowing = Borrowing.find(params.expect(:id))
    end

    # Only allow a list of trusted parameters through.
    def borrowing_params
      params.expect(borrowing: [ :book_id, :user_id, :borrowed_at, :returned_at ])
    end

    # Only allow a list of trusted parameters through - update operation
    def update_borrowing_params
      params.expect(borrowing: [ :returned_at ])
    end

    # Injecting due date on the response
    def borrowing_with_due_after_as_json(borrowing)
      borrowing.as_json.merge("due_after" => borrowing.due_after)
    end
end
