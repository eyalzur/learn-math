/**
 * Deletes a family on request (docs/features/family-account-delete), the same way the parent's own
 * "מחיקת החשבון" button does: the household, every child and their records, the parents' links and
 * open codes, and the parents' Google sign-ins (Firebase users).
 *
 *   cd api && npx tsx scripts/delete-family.ts <parent email>          # shows what would be deleted
 *   cd api && npx tsx scripts/delete-family.ts <parent email> --yes    # deletes it
 *
 * Runs against production Firestore with the caller's own Google credentials
 * (gcloud auth application-default login). FIREBASE_PROJECT_ID defaults to learn-math-506923.
 */
import { firestoreStore } from "../src/firestoreStore.ts";
import { firebaseLoginDeleter } from "../src/auth.ts";
import { adminDeleteHousehold, familyByEmail } from "../../src/cloud/server/service.ts";

const [email, flag] = process.argv.slice(2);
if (!email || !email.includes("@")) {
  console.error("usage: npx tsx scripts/delete-family.ts <parent email> [--yes]");
  process.exit(2);
}
const projectId = process.env.FIREBASE_PROJECT_ID ?? "learn-math-506923";
const store = await firestoreStore(projectId);
const family = await familyByEmail(store, email);
if (!family) {
  console.log(`No family found for ${email}.`);
  process.exit(1);
}
console.log(`Family ${family.hid} (since ${family.createdAt.slice(0, 10)})`);
console.log(`  parents:  ${family.parents.map((p) => p.email || p.uid).join(", ")}`);
console.log(`  children: ${family.children.length ? family.children.join(", ") : "(none)"}`);
if (flag !== "--yes") {
  console.log("Nothing deleted. Run again with --yes to delete all of the above.");
  process.exit(0);
}
const { parentUids } = await adminDeleteHousehold(store, family.hid);
const deleteLogin = await firebaseLoginDeleter(projectId);
for (const uid of parentUids) {
  try {
    await deleteLogin(uid);
  } catch (e) {
    if (!String(e).includes("user-not-found")) throw e;
  }
}
console.log(`Deleted: the family, ${family.children.length} children, ${parentUids.length} parent sign-ins.`);
