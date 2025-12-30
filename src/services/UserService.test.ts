import { describe, it, expect, vi, beforeEach } from "vitest";
import { UserService } from "./UserService.js";
import prisma from "../config/prisma.js";
import { cacheManager } from "../utils/cache.js";

vi.mock("../config/prisma.js", () => ({
    default: {
        user: {
            findMany: vi.fn(),
            count: vi.fn(),
            findFirst: vi.fn(),
            update: vi.fn(),
            updateMany: vi.fn()
        },
        group: {
            update: vi.fn()
        },
        $transaction: vi.fn((callback) => callback(prisma))
    }
}));

vi.mock("../utils/cache.js", () => ({
    cacheManager: {
        get: vi.fn(),
        set: vi.fn(),
        del: vi.fn(),
        invalidateByPrefix: vi.fn()
    }
}));

describe("UserService", () => {
    let userService: UserService;

    beforeEach(() => {
        userService = new UserService();
        vi.clearAllMocks();
    });

    describe("getAllUsers", () => {
        it("should return cached users if available", async () => {
            const cachedData = { users: [{ id: 1, name: "Cached John" }], total: 1, limit: 10, offset: 0 };
            (cacheManager.get as any).mockReturnValue(cachedData);

            const result = await userService.getAllUsers(10, 0);

            expect(result).toEqual({ ...cachedData, _cache: "HIT" });
            expect(prisma.user.findMany).not.toHaveBeenCalled();
        });

        it("should fetch from DB and cache result if not in cache", async () => {
            const mockUsers = [{ id: 1, name: "John" }];
            const mockTotal = 1;

            (cacheManager.get as any).mockReturnValue(undefined);
            (prisma.user.findMany as any).mockResolvedValue(mockUsers);
            (prisma.user.count as any).mockResolvedValue(mockTotal);

            const result = await userService.getAllUsers(10, 0);

            expect(result.users).toEqual(mockUsers);
            expect(result._cache).toBe("MISS");
            expect(cacheManager.set).toHaveBeenCalledWith("users:10:0", { users: mockUsers, total: mockTotal, limit: 10, offset: 0 });
        });
    });

    describe("updateUsersStatuses", () => {
        it("should perform bulk updates and invalidate cache", async () => {
            const updates = [
                { id: 1, status: "active" },
                { id: 2, status: "active" },
                { id: 3, status: "blocked" }
            ];

            await userService.updateUsersStatuses(updates as any);

            expect(prisma.user.updateMany).toHaveBeenCalledTimes(2);
            expect(cacheManager.invalidateByPrefix).toHaveBeenCalledWith("users");
        });
    });
});
