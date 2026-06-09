import { connectToMongoDB } from "../src/database/mongodb";
import { UserModel } from "../src/models/user.model";

async function main() {
    await connectToMongoDB();
    const users = await UserModel.find({}, "email username firstName createdAt")
        .sort({ createdAt: -1 })
        .lean();
    console.log(JSON.stringify(users, null, 2));
    process.exit(0);
}

main().catch((error) => {
    console.error(error);
    process.exit(1);
});
