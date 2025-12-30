import type { Request, Response, NextFunction } from "express";
import { UserService } from "../services/UserService.js";
import type { PaginationQuery, RemoveUserFromGroupParams, UpdateStatusesBody } from "../schemas/apiSchemas.js";

const userService = new UserService();

export class UserController {
    async getAllUsers(req: Request, res: Response, next: NextFunction) {
        try {
            const { limit, offset } = req.query as unknown as PaginationQuery;
            const result = await userService.getAllUsers(limit, offset);
            res.json(result);
        } catch (error) {
            next(error);
        }
    }

    async removeUserFromGroup(req: Request, res: Response, next: NextFunction) {
        try {
            const { userId, groupId } = req.params as unknown as RemoveUserFromGroupParams;
            const result = await userService.removeUserFromGroup(userId, groupId);
            res.json(result);
        } catch (error) {
            next(error);
        }
    }

    async updateUsersStatuses(req: Request, res: Response, next: NextFunction) {
        try {
            const body = req.body as UpdateStatusesBody;
            const result = await userService.updateUsersStatuses(body);
            res.json(result);
        } catch (error) {
            next(error);
        }
    }
}
