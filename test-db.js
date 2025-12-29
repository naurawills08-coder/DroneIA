const mongoose = require('mongoose');

const fs = require('fs');
const path = require('path');

// Manually parse .env.local to avoid dependencies
try {
    const envPath = path.join(__dirname, '.env.local');
    if (fs.existsSync(envPath)) {
        const envConfig = fs.readFileSync(envPath, 'utf8');
        envConfig.split('\n').forEach(line => {
            const match = line.match(/^([^=]+)=(.*)$/);
            if (match) {
                process.env[match[1].trim()] = match[2].trim().replace(/^["']|["']$/g, '');
            }
        });
    }
} catch (e) {
    console.warn("Warning: Could not read .env.local");
}

const uri = process.env.MONGODB_URI;

if (!uri) {
    console.error("❌ MONGODB_URI not found in .env.local");
    process.exit(1);
}

console.log("🔄 Attempting to connect to MongoDB...");
console.log(`URI: ${uri.replace(/:([^:@]+)@/, ':****@')}`); // Mask password

mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 })
    .then(() => {
        console.log("✅ SUCCESS: Connected to MongoDB!");
        console.log("Your IP is whitelisted and credentials are correct.");
        process.exit(0);
    })
    .catch(err => {
        console.error("\n❌ CONNECTION FAILED");
        console.error("Error Name:", err.name);
        console.error("Error Message:", err.message);

        if (err.message.includes('buffering timed out') || err.name === 'MongooseServerSelectionError') {
            console.log("\n⚠️  DIAGNOSIS: IP Address Blocked");
            console.log("Your current IP address is likely not whitelisted in MongoDB Atlas.");
            console.log("1. Go to MongoDB Atlas (cloud.mongodb.com)");
            console.log("2. Network Access -> Add IP Address -> Add Current IP");
        }
        process.exit(1);
    });
