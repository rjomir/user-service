import { Router } from "express";
import { UserController } from "../controllers/UserController.js";
import { GroupController } from "../controllers/GroupController.js";
import { validate } from "../middleware/validate.js";
import { paginationSchema, removeUserFromGroupSchema, updateStatusesSchema } from "../schemas/apiSchemas.js";

const router = Router();
const userController = new UserController();
const groupController = new GroupController();

router.get("/users", validate(paginationSchema), userController.getAllUsers);

router.patch("/users/statuses", validate(updateStatusesSchema), userController.updateUsersStatuses);

router.delete("/users/:userId/groups/:groupId", validate(removeUserFromGroupSchema), userController.removeUserFromGroup);

router.get("/groups", validate(paginationSchema), groupController.getAllGroups);

export default router;
