import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import { app } from "./index.js";
import prisma from "./config/prisma.js";

vi.mock("./config/prisma.js", () => ({
    default: {
        user: {
            findMany: vi.fn(),
            count: vi.fn(),
        },
        group: {
            findMany: vi.fn(),
            count: vi.fn(),
        }
    }
}));


describe("API Integration Tests", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe("GET /", () => {
        it("should return welcome message", async () => {
            const response = await request(app).get("/");
            expect(response.status).toBe(200);
            expect(response.body.status).toBe("success");
            expect(response.body.message).toBe("User Service API is running");
        });
    });

    describe("GET /api/v1/users", () => {
        it("should return users and have x-request-id header", async () => {
            const mockUsers = [{ id: 1, name: "John", email: "john@example.com" }];
            (prisma.user.findMany as any).mockResolvedValue(mockUsers);
            (prisma.user.count as any).mockResolvedValue(1);

            const response = await request(app).get("/api/v1/users");

            expect(response.status).toBe(200);
            expect(response.body.users).toEqual(mockUsers);
            expect(response.headers).toHaveProperty("x-request-id");
        });

        it("should return 400 for invalid pagination", async () => {
            const response = await request(app).get("/api/v1/users?limit=invalid");

            expect(response.status).toBe(400);
            expect(response.body.status).toBe("error");
            expect(response.body.message).toBe("Validation failed");
        });
    });

    describe("GET /api/v1/groups", () => {
        it("should return groups", async () => {
            const mockGroups = [{ id: 1, name: "Admins", status: "notEmpty" }];
            (prisma.group.findMany as any).mockResolvedValue(mockGroups);
            (prisma.group.count as any).mockResolvedValue(1);

            const response = await request(app).get("/api/v1/groups");

            expect(response.status).toBe(200);
            expect(response.body.groups).toEqual(mockGroups);
        });
    });
});
