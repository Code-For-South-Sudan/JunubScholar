import { ApiError } from '../errors/ApiError.js';

export function parseBody(schema, body) {
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    const details = parsed.error.issues.map((issue) => ({ field: issue.path.join('.'), message: issue.message }));
    throw new ApiError(400, 'Please check the submitted fields.', details);
  }
  return parsed.data;
}

export function parseQuery(schema, query) {
  const parsed = schema.safeParse(query);
  if (!parsed.success) throw new ApiError(400, 'Invalid query parameters.');
  return parsed.data;
}
