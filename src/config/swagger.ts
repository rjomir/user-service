import swaggerJsdoc from "swagger-jsdoc";

const port = process.env.PORT || 8080;

export const swaggerOptions: swaggerJsdoc.Options = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "User Service API",
            version: "1.0.0",
            description: "A simple User Service API with Prisma and Express",
        },
        servers: [
            {
                url: `http://localhost:${port}`,
            },
        ],
        components: {
            schemas: {
                Group: {
                    type: "object",
                    properties: {
                        id: { type: "integer" },
                        name: { type: "string" },
                        status: { type: "string", enum: ["empty", "notEmpty"] },
                        createdAt: { type: "string", format: "date-time" }
                    }
                },
                User: {
                    type: "object",
                    properties: {
                        id: { type: "integer" },
                        name: { type: "string" },
                        email: { type: "string" },
                        status: { type: "string", enum: ["pending", "active", "blocked"] },
                        groupId: { type: "integer", nullable: true },
                        createdAt: { type: "string", format: "date-time" },
                        group: { $ref: "#/components/schemas/Group" }
                    }
                },
                BulkUpdateStatusItem: {
                    type: "object",
                    required: ["id", "status"],
                    properties: {
                        id: { type: "integer" },
                        status: { type: "string", enum: ["pending", "active", "blocked"] }
                    }
                },
                Error: {
                    type: "object",
                    properties: {
                        status: { type: "string", example: "error" },
                        message: { type: "string" },
                        errors: {
                            type: "array",
                            items: {
                                type: "object",
                                properties: {
                                    path: { type: "string" },
                                    message: { type: "string" }
                                }
                            }
                        }
                    }
                }
            }
        }
    },
    apis: ["./src/routes/*.ts", "./src/docs/*.ts", "./dist/routes/*.js", "./dist/docs/*.js"],
};

export const swaggerSpec = swaggerJsdoc(swaggerOptions);
