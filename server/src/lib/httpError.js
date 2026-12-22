// An error with an HTTP status code. Throw it from any route; the error
// handler turns it into a JSON response like { error: { message } }.
export class HttpError extends Error {
  constructor(status, message, details) {
    super(message)
    this.status = status
    this.details = details
  }
}
