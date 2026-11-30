"use client";

import { useState } from "react";

import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";

import { auth, db } from "@/lib/firebase";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
	const [username, setUsername] = useState("");
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");

	const [error, setError] = useState("");
	const router = useRouter();

	async function handleRegister(e: React.SubmitEvent<HTMLFormElement>) {
		e.preventDefault();

		setError("");

		try {
			// create authenticated acc in firebase
			// + get uid
			const userCreds = await createUserWithEmailAndPassword(auth, email, password);

			// get user from receipt
			const user = userCreds.user;

			// save info in firestore
			await setDoc(doc(db, "users", user.uid), {
				username: username,
				email: email,
				role: "user",
			});

			// redirect to login
			router.push("/login");
		} catch (error) {
			setError("Registration failed. Please try again.");
			console.error(error);
		}
	}

	return (
		<main className="flex min-h-[calc(100vh-10rem)] items-center justify-center">
			<form
				onSubmit={handleRegister}
				className="fieldset w-full max-w-sm rounded-box bg-base-200 p-4"
			>
				<h1 className="text-xl font-bold mb-3">Register your account</h1>

				<label className="label">Username</label>

				<input
					type="text"
					className="input w-full"
					placeholder="Username"
					value={username}
					onChange={(e) => setUsername(e.target.value)}
					required
				/>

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
					Register
				</button>
			</form>
		</main>
	);
}
