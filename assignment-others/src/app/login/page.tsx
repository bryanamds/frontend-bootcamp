"use client";

import { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "@/lib/firebase";

export default function LoginPage() {
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");

	const [error, setError] = useState("");

	async function handleLogin(e: React.SubmitEvent<HTMLFormElement>) {
		e.preventDefault();

		setError("");

		try {
			const userCreds = await signInWithEmailAndPassword(auth, email, password);

			const user = userCreds.user;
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

				<label className="label">Email</label>

				<input
					type="email"
					className="input w-full"
					placeholder="Email"
					value={email}
					onChange={(e) => setEmail(e.target.value)}
					required
				/>

				<label className="label">Password</label>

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
