import express from 'express';
import { ZodTypeAny } from 'zod';

interface ValidationSchemas {
    body?: ZodTypeAny;
    params?: ZodTypeAny;
    query?: ZodTypeAny;
}

/**
 * Valida body, params y query de la petición contra esquemas Zod y delega errores al errorHandler.
 */
export const validate = (schemas: ValidationSchemas) => {
    return (req: express.Request, _res: express.Response, next: express.NextFunction) => {
        try {
            if (schemas.params) {
                req.params = schemas.params.parse(req.params);
            }
            if (schemas.query) {
                req.query = schemas.query.parse(req.query);
            }
            if (schemas.body) {
                req.body = schemas.body.parse(req.body);
            }
            return next();
        } catch (error) {
            return next(error);
        }
    };
};
