import * as db from "../db/users";

export async function listUsers() {
	return db.listUsers();
}