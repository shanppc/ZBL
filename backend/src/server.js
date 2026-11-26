require("dotenv").config();

const app = require("./app");
const prisma = require("./config/prisma");

const PORT = process.env.PORT || 3000;

let server;

async function startServer() {
    try {
        await prisma.$connect();

        server = app.listen(PORT, () => {
            console.log(`ZBL server running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Failed to start ZBL server:", error);
        await prisma.$disconnect();
        process.exit(1);
    }
}

async function shutdown(signal) {
    console.log(`${signal} received. Shutting down ZBL...`);

    if (server) {
        server.close(async () => {
            try {
                await prisma.$disconnect();
                console.log("Database disconnected. Server stopped.");
                process.exit(0);
            } catch (error) {
                console.error("Error during shutdown:", error);
                process.exit(1);
            }
        });
    } else {
        await prisma.$disconnect();
        process.exit(0);
    }
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

startServer();
