import express from "express";
import cors from "cors";
import helmet from "helmet";
import { pinoHttp } from "pino-http";
import swaggerUi from "swagger-ui-express";
import { swaggerSpec } from "./config/swagger.js";
import apiRoutes from "./routes/api.js";
import prisma from "./config/prisma.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { requestTracer } from "./middleware/requestTracer.js";
import logger from "./utils/logger.js";

const app = express();
const port = process.env.PORT || 3000;

app.use(helmet());
app.use(cors());
app.use(requestTracer);
app.use(pinoHttp({ 
    logger,
    genReqId: (req) => req.headers["x-request-id"] || "unknown"
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use("/api/v1", apiRoutes);
app.use(errorHandler);

const server = app.listen(port, () => {
    logger.info(`Server is running on http://localhost:${port}`);
    logger.info(`Swagger UI available at http://localhost:${port}/api-docs`);
});

const shutdown = async () => {
    logger.info("Shutting down gracefully...");
    server.close(async () => {
        logger.info("HTTP server closed.");
        await prisma.$disconnect();
        logger.info("Database connection closed.");
        process.exit(0);
    });

    setTimeout(() => {
        logger.error("Could not close connections in time, forcefully shutting down");
        process.exit(1);
    }, 10000);
};

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
