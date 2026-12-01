// app/login/page.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FirebaseError } from "firebase/app";
import {
	signInWithEmailAndPassword,
	signOut,
	setPersistence,
	browserLocalPersistence,
	browserSessionPersistence,
} from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

export default function LoginPage() {
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [remember, setRemember] = useState(true);
	const [error, setError] = useState("");
	const [submitting, setSubmitting] = useState(false);
	const router = useRouter();

	async function handleLogin(e: React.SubmitEvent<HTMLFormElement>) {
		e.preventDefault();
		setError("");
		setSubmitting(true);

		try {
			// must run BEFORE signing in
			await setPersistence(
				auth,
				remember ? browserLocalPersistence : browserSessionPersistence,
			);

			const cred = await signInWithEmailAndPassword(
				auth,
				email.trim().toLowerCase(),
				password,
			);

			const snap = await getDoc(doc(db, "users", cred.user.uid));
			if (!snap.exists()) {
				await signOut(auth);
				throw new Error("User profile not found");
			}

			if (snap.data().role === "admin") {
				router.push("/admin/dashboard");
			} else {
				router.push(`/user/${cred.user.uid}`); // matches your route
			}
		} catch (err) {
			if (
				err instanceof FirebaseError &&
				(err.code === "auth/invalid-credential" || err.code === "auth/invalid-email")
			) {
				setError("Incorrect email or password.");
			} else if (err instanceof FirebaseError && err.code === "auth/too-many-requests") {
				setError("Too many attempts. Please try again later.");
			} else {
				setError("Login failed. Please try again.");
			}
			console.error(err);
		} finally {
			setSubmitting(false);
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

				<label className="label cursor-pointer justify-start gap-2">
					<input
						type="checkbox"
						className="checkbox checkbox-sm"
						checked={remember}
						onChange={(e) => setRemember(e.target.checked)}
					/>
					Remember me
				</label>

				{error && <p className="text-error">{error}</p>}

				<button type="submit" className="btn btn-neutral mt-4" disabled={submitting}>
					{submitting ? "Logging in..." : "Login"}
				</button>
			</form>
		</main>
	);
}
