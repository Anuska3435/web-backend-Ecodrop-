import { UserService } from "../services/user.service";
import { z } from "zod";
import { CreateUserDTO, LoginUserDTO, normalizeEmail, normalizeRegisterBody } from "../dtos/user.dto";
import { ApiResponseHelper } from "../utils/apihelper.util";
import { Request, Response } from "express";
const userService = new UserService();

export class UserController {
    async createUser(req: Request, res: Response) {
        try {
            const userData = CreateUserDTO.safeParse(normalizeRegisterBody(req.body));
            if (!userData.success) {
                return ApiResponseHelper
                    .error(res, z.prettifyError(userData.error), 400);
            }
            const user = await userService.createUser(userData.data);
            return ApiResponseHelper.success(res, user, "User created successfully");
        } catch (error: Error | any | unknown) {
            const mongoError = error as { code?: number; keyPattern?: Record<string, number> };
            if (mongoError.code === 11000) {
                const field = Object.keys(mongoError.keyPattern ?? {})[0];
                if (field === "email") {
                    return ApiResponseHelper.error(
                        res,
                        "Email is already registered. Please log in instead.",
                        400
                    );
                }
                if (field === "username") {
                    return ApiResponseHelper.error(
                        res,
                        "Username is already taken. Try again with a different email.",
                        400
                    );
                }
            }
            return ApiResponseHelper.error(
                res,
                error instanceof Error ? error.message : "Internal Server Error",
                (error as { status?: number }).status || 500
            );
        }
    }
    
    async loginUser(req: Request, res: Response) {
        try{
            const parsedData = LoginUserDTO.safeParse({
                ...req.body,
                email: normalizeEmail(String(req.body.email ?? "")),
            });
            if (!parsedData.success) {
                return ApiResponseHelper
                    .error(res, z.prettifyError(parsedData.error), 400);
            }
            const { user, token } = await userService.loginUser(parsedData.data);
            return ApiResponseHelper.success(res, { user, token }, "Login successful");
        }catch (error: Error | any | unknown) {
            return ApiResponseHelper.error(
                res,
                error.message || "Internal Server Error",
                error.status || 500
            );
        }
    }
}