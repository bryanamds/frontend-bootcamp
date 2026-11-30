"use client";

import { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth, db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import { useRouter } from "next/navigation";

export default function LoginPage() {
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");

	const [error, setError] = useState("");
	const router = useRouter();

	async function handleLogin(e: React.SubmitEvent<HTMLFormElement>) {
		e.preventDefault();

		setError("");

		try {
			const userCreds = await signInWithEmailAndPassword(auth, email, password);

			const user = userCreds.user;

			// fetching
			const userDoc = await getDoc(doc(db, "users", user.uid));

			if (!userDoc.exists()) {
				throw new Error("User profile isn't found!");
			}

			const userData = userDoc.data();

			// redirecting
			if (userData.role === "admin") {
				router.push("/admin/dashboard");
			} else if (userData.role === "user") {
				router.push("/user/profile");
			}
		} catch (error) {
			setError("Login failed. Please try again.");
			console.error(error);
		}
	}

	return (
		<main className="flex min-h-[calc(100vh-10rem)] items-center justify-center">
			<form
				onSubmit={handleLogin}
				className="fieldset w-full max-w-sm rounded-box bg-base-200 p-4"
			>
				<h1 className="text-xl font-bold mb-3">Login</h1>

				<input
					type="email"
					className="input w-full"
					placeholder="Email"
					value={email}
					onChange={(e) => setEmail(e.target.value)}
					required
				/>

				<input
					type="password"
					className="input w-full"
					placeholder="Password"
					value={password}
					onChange={(e) => setPassword(e.target.value)}
					required
				/>

				{error && <p className="text-error">{error}</p>}

				<button type="submit" className="btn btn-neutral mt-4">
					Login
				</button>
			</form>
		</main>
	);
}
