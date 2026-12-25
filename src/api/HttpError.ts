export class HttpError extends Error {
  status: number;

  constructor(status: number) {
    super(`HTTP Error: ${status}`);
    this.status = status;
  }
}
