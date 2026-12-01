"use client";

import LogoutButton from "@/components/LogoutButton";
import RouteGuard from "@/components/RouteGuard";

export default function DashboardPage() {
	return (
		<RouteGuard requiredRole="admin">
			<div>
				<h1>Admin Dashboard</h1>
				<p>Welcome back, admin!</p>
				<LogoutButton />
			</div>
		</RouteGuard>
	);
}
