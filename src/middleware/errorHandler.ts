import type { Request, Response, NextFunction } from "express";
import logger from "../utils/logger.js";

export const errorHandler = (err: Error, req: Request, res: Response, next: NextFunction) => {
    logger.error({
        msg: err.message,
        stack: err.stack,
        path: req.path,
        method: req.method,
        requestId: req.headers["x-request-id"]
    });

    const statusCode = res.statusCode !== 200 ? res.statusCode : 500;
    
    res.status(statusCode).json({
        status: "error",
        message: err.message || "Internal Server Error",
        stack: process.env.NODE_ENV === "production" ? undefined : err.stack,
    });
};
