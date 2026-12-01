"use client";

import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { auth, db } from "@/lib/firebase";

type Role = "user" | "admin";
type RouteStatus = "checking" | "allowed" | "denied" | "error";

interface RouteGuardProps {
	children: ReactNode;
	requiredRole: Role;
	userId?: string;
}

export default function RouteGuard({ children, requiredRole, userId }: RouteGuardProps) {
	const router = useRouter();
	const [status, setStatus] = useState<RouteStatus>("checking");

	useEffect(() => {
		let active = true;
		let latestCheck = 0;

		const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
			const checkId = ++latestCheck;
			setStatus("checking");

			if (!currentUser) {
				setStatus("denied");
				router.replace("/login");
				return;
			}

			try {
				const userDoc = await getDoc(doc(db, "users", currentUser.uid));
				const role = userDoc.exists() ? userDoc.data().role : undefined;

				if (!active || checkId !== latestCheck) {
					return;
				}

				if (role === requiredRole && (!userId || currentUser.uid === userId)) {
					setStatus("allowed");
					return;
				}

				setStatus("denied");

				if (role === "admin") {
					router.replace("/admin/dashboard");
				} else if (role === "user") {
					router.replace(`/user/${currentUser.uid}`);
				} else {
					router.replace("/login");
				}
			} catch (error) {
				if (active && checkId === latestCheck) {
					console.error("Could not verify route access.", error);
					setStatus("error");
				}
			}
		});

		return () => {
			active = false;
			unsubscribe();
		};
	}, [requiredRole, router, userId]);

	if (status === "checking") {
		return <p role="status">Checking access...</p>;
	}

	if (status === "error") {
		return <p role="alert">Could not verify access. Please refresh and try again.</p>;
	}

	if (status !== "allowed") {
		return null;
	}

	return children;
}
