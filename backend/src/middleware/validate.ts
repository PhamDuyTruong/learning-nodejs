/**
 * Middleware validate body/query với Zod (Validation)
 * Phỏng vấn: Dùng schema.validate() trước khi vào controller
 */
import type { Request, Response, NextFunction } from 'express';
import type { ZodSchema } from 'zod';

type ValidateSource = 'body' | 'query' | 'params';

export function validate(schema: ZodSchema, source: ValidateSource = 'body') {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const data = req[source];
    const result = schema.safeParse(data);
    if (!result.success) {
      next(result.error);
      return;
    }
    req[source] = result.data;
    next();
  };
}
