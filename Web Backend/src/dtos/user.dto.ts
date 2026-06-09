import { z } from "zod";
import { UserSchema } from "../types/user.type";

export function normalizeEmail(email: string) {
    return email.trim().toLowerCase().replace(/\s+/g, "");
}

export function normalizeFullName(name: string) {
    return name.trim().replace(/\s+/g, " ");
}

export function normalizeRegisterBody(body: Record<string, unknown>) {
    const fullName = normalizeFullName(String(body.fullName ?? body.firstName ?? ""));
    const email = normalizeEmail(String(body.email ?? ""));

    return {
        firstName: fullName,
        lastName: body.lastName
            ? String(body.lastName).trim()
            : fullName.split(" ").slice(1).join(" ") || "User",
        username: body.username
            ? String(body.username).trim()
            : email.split("@")[0] ||
              fullName.toLowerCase().replace(/\s+/g, "") ||
              "user",
        email,
        password: body.password,
        confirmPassword: body.confirmPassword ?? body.password,
    };
}

const CreateUserBaseDTO = UserSchema.pick({
    firstName: true,
    lastName: true,
    email: true,
    username: true,
    password: true
});

export const CreateUserDTO = CreateUserBaseDTO.extend({
    confirmPassword: z.string().min(6, "Confirm password must be at least 6 characters long")
}).refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"]
});

export type CreateUserDTO = z.infer<typeof CreateUserDTO>;

export const LoginUserDTO = UserSchema.pick({
    email: true,
    password: true
});
export type LoginUserDTO = z.infer<typeof LoginUserDTO>;