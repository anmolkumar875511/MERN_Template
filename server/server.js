import 'dotenv/config';
import app from './src/app.js';
import connectDB from './src/common/config/db.config.js';

async function main() {
    await connectDB();
    app.listen(process.env.PORT, () => {
        console.log(
            `Server is running at http://127.0.0.1:${process.env.PORT} in ${process.env.ENV}`
        );
    });
}

main().catch((error) => {
    console.log('Failed to start server...', error);
    process.exit(1);
});
