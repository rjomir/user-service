import pino, { type LoggerOptions } from "pino";

const options: LoggerOptions = {
    level: process.env.LOG_LEVEL || "info",
};

if (process.env.NODE_ENV === "development") {
    options.transport = {
        target: "pino-pretty",
        options: {
            colorize: true
        }
    };
}

const logger = pino(options);

export default logger;
