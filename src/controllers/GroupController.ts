import type { Request, Response, NextFunction } from "express";
import { GroupService } from "../services/GroupService.js";
import type { PaginationQuery } from "../schemas/apiSchemas.js";

const groupService = new GroupService();

export class GroupController {
    async getAllGroups(req: Request, res: Response, next: NextFunction) {
        try {
            const { limit, offset } = req.query as unknown as PaginationQuery;
            const result = await groupService.getAllGroups(limit, offset);
            res.json(result);
        } catch (error) {
            next(error);
        }
    }
}
