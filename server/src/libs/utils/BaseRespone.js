export class BaseResponse {
  constructor({ code, message, result }) {
    this.code = code ?? 500;
    this.message = message ?? '';
    this.result = result ?? {};
  }
}
