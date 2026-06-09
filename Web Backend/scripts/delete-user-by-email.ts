import { connectToMongoDB } from "../src/database/mongodb";
import { UserModel } from "../src/models/user.model";
import { normalizeEmail } from "../src/dtos/user.dto";

const email = process.argv[2];

async function main() {
    if (!email) {
        console.error("Usage: npx tsx scripts/delete-user-by-email.ts <email>");
        process.exit(1);
    }

    await connectToMongoDB();
    const normalized = normalizeEmail(email);
    const deleted = await UserModel.findOneAndDelete({ email: normalized });

    if (!deleted) {
        console.log(`No user found for email: ${normalized}`);
        process.exit(1);
    }

    console.log(`Deleted user: ${deleted.email} (${deleted.username})`);
    process.exit(0);
}

main().catch((error) => {
    console.error(error);
    process.exit(1);
});
