import { z } from "zod";

export const paginationSchema = z.object({
    query: z.object({
        limit: z.string().optional().transform(v => parseInt(v || "10")).pipe(z.number().min(1).max(100)),
        offset: z.string().optional().transform(v => parseInt(v || "0")).pipe(z.number().min(0))
    })
});

export type PaginationQuery = z.infer<typeof paginationSchema>["query"];

export const updateStatusesSchema = z.object({
    body: z.array(z.object({
        id: z.number(),
        status: z.enum(["pending", "active", "blocked"])
    })).max(500)
});

export type UpdateStatusesBody = z.infer<typeof updateStatusesSchema>["body"];

export const removeUserFromGroupSchema = z.object({
    params: z.object({
        userId: z.string().transform(v => parseInt(v)),
        groupId: z.string().transform(v => parseInt(v))
    })
});

export type RemoveUserFromGroupParams = z.infer<typeof removeUserFromGroupSchema>["params"];
