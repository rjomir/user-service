import prisma from "../config/prisma.js";
import { cacheManager } from "../utils/cache.js";

export class GroupService {
    async getAllGroups(limit: number, offset: number) {
        const cacheKey = `groups:${limit}:${offset}`;
        const cachedData = cacheManager.get<{ groups: any[], total: number, limit: number, offset: number }>(cacheKey);

        if (cachedData) {
            return { ...cachedData, _cache: "HIT" };
        }

        const [groups, total] = await Promise.all([
            prisma.group.findMany({
                take: limit,
                skip: offset,
                orderBy: { id: "asc" }
            }),
            prisma.group.count()
        ]);

        const result = { groups, total, limit, offset };
        cacheManager.set(cacheKey, result);
        return { ...result, _cache: "MISS" };
    }
}
