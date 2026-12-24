
import "dotenv/config";
import mongoose from "mongoose";

const checkMigration = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    const client = mongoose.connection.getClient();

    const source = client.db("test");
    const target = client.db("shawl_store");

    for (const name of ["products", "admins"]) {
      const sourceDocs = await source.collection(name).find({}).toArray();
      const targetDocs = await target.collection(name).find({}).toArray();

      const targetIds = new Set(
        targetDocs.map((doc) => doc._id.toString())
      );

      const matchingIds = sourceDocs.filter((doc) =>
        targetIds.has(doc._id.toString())
      );

      console.log(`\n========== ${name} ==========`);
      console.log("test count:", sourceDocs.length);
      console.log("shawl_store count:", targetDocs.length);
      console.log("Matching IDs:", matchingIds.length);
      console.log("Missing in shawl_store:", sourceDocs.length - matchingIds.length);

      if (name === "products") {
        console.log("\nProducts in shawl_store:");
        targetDocs.forEach((doc) => {
          console.log({
            name: doc.name,
            sku: doc.sku,
            id: doc._id.toString(),
          });
        });
      }

      if (name === "admins") {
        console.log("\nAdmin email comparison:");
        console.log(
          "test:",
          sourceDocs.map((doc) => doc.email)
        );
        console.log(
          "shawl_store:",
          targetDocs.map((doc) => doc.email)
        );
      }
    }
  } catch (error) {
    console.error("Inspection failed:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

checkMigration();
