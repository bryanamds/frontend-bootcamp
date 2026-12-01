"use client";

import { useParams } from "next/navigation";
import RouteGuard from "@/components/RouteGuard";
import LogoutButton from "@/components/LogoutButton";

export default function ProfilePage() {
	const { uid } = useParams<{ uid: string }>();

	return (
		<RouteGuard requiredRole="user" userId={uid}>
			<div>
				<h1>User Profile</h1>
				<p>Welcome back, user {uid}!</p>
				<LogoutButton />
			</div>
		</RouteGuard>
	);
}
