
import "dotenv/config";
import mongoose from "mongoose";

const migrateDatabase = async () => {
  try {
    const uri = process.env.MONGODB_URI;

    if (!uri) {
      throw new Error("MONGODB_URI is missing.");
    }

    // Connect to the final database.
    await mongoose.connect(uri, {
      dbName: "shawl_store",
    });

    console.log("Connected to MongoDB.");
    console.log("Target database:", mongoose.connection.name);

    const client = mongoose.connection.getClient();

    // Source and destination databases.
    const sourceDB = client.db("test");
    const targetDB = client.db("shawl_store");

    const collections = ["products", "admins"];

    for (const collectionName of collections) {
      console.log(`\nChecking ${collectionName}...`);

      const sourceCollection = sourceDB.collection(collectionName);
      const targetCollection = targetDB.collection(collectionName);

      const sourceDocuments = await sourceCollection
        .find({})
        .toArray();

      const targetCount = await targetCollection.countDocuments();

      console.log("Source documents:", sourceDocuments.length);
      console.log("Destination documents:", targetCount);

      if (sourceDocuments.length === 0) {
        console.log("No source documents. Skipping.");
        continue;
      }

      // Never overwrite or duplicate existing destination data.
      if (targetCount > 0) {
        throw new Error(
          `Destination ${collectionName} is not empty. Migration stopped safely.`
        );
      }

      await targetCollection.insertMany(sourceDocuments, {
        ordered: true,
      });

      const migratedCount = await targetCollection.countDocuments();

      if (migratedCount !== sourceDocuments.length) {
        throw new Error(
          `Verification failed for ${collectionName}.`
        );
      }

      console.log(
        `${collectionName} migrated successfully: ${migratedCount}`
      );
    }

    console.log("\nMigration process completed.");
    console.log("Verify both collections in shawl_store.");
  } catch (error) {
    console.error("\nMigration failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

migrateDatabase();
