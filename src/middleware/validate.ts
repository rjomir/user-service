import type { Request, Response, NextFunction } from "express";
import { z, ZodError } from "zod";

export const validate = <T extends z.ZodType>(schema: T) => {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            const validated = await schema.parseAsync({
                body: req.body,
                query: req.query,
                params: req.params,
            });
            
            const v = validated as Record<string, unknown>;
            if (v["body"]) req.body = v["body"];
            if (v["query"]) {
                Object.defineProperty(req, "query", {
                    value: v["query"],
                    enumerable: true,
                    writable: true,
                    configurable: true
                });
            }
            if (v["params"]) {
                Object.defineProperty(req, "params", {
                    value: v["params"],
                    enumerable: true,
                    writable: true,
                    configurable: true
                });
            }
            
            return next();
        } catch (error) {
            if (error instanceof ZodError) {
                return res.status(400).json({
                    status: "error",
                    message: "Validation failed",
                    errors: error.issues.map(issue => ({
                        path: issue.path.join("."),
                        message: issue.message
                    }))
                });
            }
            return next(error);
        }
    };
};
