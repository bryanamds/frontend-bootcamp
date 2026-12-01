"use client";

import { useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";

export default function LogoutButton() {
	const router = useRouter();

	async function handleLogout() {
		await signOut(auth);
		router.push("/login");
	}

	return (
		<button className="btn btn-outline" onClick={handleLogout}>
			Logout
		</button>
	);
}
