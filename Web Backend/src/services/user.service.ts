import { UserMongoRepository } from "../repositories/user.repository";
import { CreateUserDTO, LoginUserDTO, normalizeEmail } from "../dtos/user.dto";
import { IUser } from "../models/user.model";
import { HttpException } from "../exceptions/http-exception";
import bcryptjs from "bcryptjs";
import jwt from "jsonwebtoken";
import { SECRET_KEY } from "../configs/constant";

const userRepository = new UserMongoRepository();

const resolveUniqueUsername = async (baseUsername: string): Promise<string> => {
    const base = baseUsername.trim().toLowerCase();
    let username = base;
    let suffix = 1;

    while (await userRepository.getUserByUsername(username)) {
        username = `${base}${suffix}`;
        suffix++;
    }

    return username;
};

const sanitizeUser = (user: IUser) => {
    const sanitized = user.toObject();
    delete sanitized.password;
    return sanitized;
};

export class UserService {
    async createUser(userData: CreateUserDTO) {
        const email = normalizeEmail(userData.email);
        const username = await resolveUniqueUsername(userData.username);

        const existingEmail = await userRepository.getUserByEmail(email);
        if (existingEmail) {
            throw new HttpException(
                400,
                "Email is already registered. Please log in instead."
            );
        }

        const hashedPassword = await bcryptjs.hash(userData.password, 10);
        const newUser = await userRepository.createUser({
            firstName: userData.firstName.trim(),
            lastName: userData.lastName.trim(),
            email,
            username,
            password: hashedPassword,
            role: "user"
        });

        return sanitizeUser(newUser);
    }

    async loginUser(loginData: LoginUserDTO){
        const user = await userRepository.getUserByEmail(normalizeEmail(loginData.email));
        if (!user) {
            throw new HttpException(400, "Invalid email or password");
        }
        const isPasswordValid = await bcryptjs.compare(
            loginData.password,
            user.password
        );
        if (!isPasswordValid) {
            throw new HttpException(400, "Invalid email or password");
        }
        const token = jwt.sign(
            { id: user._id, email: user.email, role: user.role }, // payload
            SECRET_KEY,
            { expiresIn: "30d" }
        );
        return { user: sanitizeUser(user), token };
    }
}