import prisma from "../config/prisma.js";
import { cacheManager } from "../utils/cache.js";

export class UserService {
    async getAllUsers(limit: number, offset: number) {
        const cacheKey = `users:${limit}:${offset}`;
        const cachedData = cacheManager.get<{ users: any[], total: number, limit: number, offset: number }>(cacheKey);

        if (cachedData) {
            return { ...cachedData, _cache: "HIT" };
        }

        const [users, total] = await Promise.all([
            prisma.user.findMany({
                take: limit,
                skip: offset,
                orderBy: { id: "asc" },
                include: { group: true }
            }),
            prisma.user.count()
        ]);

        const result = { users, total, limit, offset };
        cacheManager.set(cacheKey, result);
        return { ...result, _cache: "MISS" };
    }

    async removeUserFromGroup(userId: number, groupId: number) {
        const result = await prisma.$transaction(async (tx) => {
            const user = await tx.user.findFirst({
                where: { id: userId, groupId: groupId }
            });

            if (!user) {
                throw new Error("User not found in the specified group");
            }

            await tx.user.update({
                where: { id: userId },
                data: { groupId: null }
            });

            const remainingMembersCount = await tx.user.count({
                where: { groupId: groupId }
            });

            if (remainingMembersCount === 0) {
                await tx.group.update({
                    where: { id: groupId },
                    data: { status: "empty" }
                });
                cacheManager.invalidateByPrefix("groups");
            }

            return { message: "User removed from group successfully" };
        });

        cacheManager.invalidateByPrefix("users");
        return result;
    }

    async updateUsersStatuses(updates: { id: number; status: string }[]) {
        const validStatuses = ["pending", "active", "blocked"];
        for (const update of updates) {
            if (!validStatuses.includes(update.status)) {
                throw new Error(`Invalid status: ${update.status}`);
            }
        }

        const result = await prisma.$transaction(async (tx) => {
            const statusGroups: Record<string, number[]> = {};
            
            for (const update of updates) {
                if (!statusGroups[update.status]) {
                    statusGroups[update.status] = [];
                }
                statusGroups[update.status]!.push(update.id);
            }

            for (const [status, ids] of Object.entries(statusGroups)) {
                await tx.user.updateMany({
                    where: {
                        id: { in: ids }
                    },
                    data: { status }
                });
            }

            return { message: `${updates.length} users updated successfully` };
        });

        cacheManager.invalidateByPrefix("users");
        return result;
    }
}
