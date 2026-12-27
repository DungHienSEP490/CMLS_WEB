export const HttpStatusCode = {
  Ok: 200,
  Created: 201,
  NoContent: 204,
  MultipleChoices: 300,
  BadRequest: 400,
  Unauthorized: 401,
  Forbidden: 403,
  NotFound: 404,
  Conflict: 409,
  UnprocessableEntity: 422,
  InternalServerError: 500,
} as const;

export type HttpStatusCode =
  (typeof HttpStatusCode)[keyof typeof HttpStatusCode];

export function isSuccessStatus(status: number): boolean {
  return status >= HttpStatusCode.Ok && status < HttpStatusCode.MultipleChoices;
}
