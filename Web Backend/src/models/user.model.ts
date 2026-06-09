import mongoose, { Schema, Document } from "mongoose";
import { UserType } from "../types/user.type";

export interface IUser extends UserType, Document {
    // can add mongo related attr
    _id: mongoose.Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}
const UserMongoSchema: Schema = new Schema<IUser>(
    {
        firstName: { type: String, required: true, trim: true },
        lastName: { type: String, required: true, trim: true },
        email: { type: String, required: true, unique: true, trim: true, lowercase: true },
        username: { type: String, required: true, unique: true, trim: true },
        password: { type: String, required: true, select: false },
        role: { type: String, enum: ["admin", "user"], default: "user" }
    },
    {
        timestamps: true // createdAt and updatedAt will be automatically added and managed by mongoose
    }
)

UserMongoSchema.set("toJSON", {
    transform: (_doc, ret) => {
        const obj = ret as Record<string, unknown>;
        delete obj.password;
        delete obj.__v;
        return obj;
    }
});

export const UserModel = mongoose.model<IUser>
(
    "User", // db.users -> Model Name "User"
    UserMongoSchema
);