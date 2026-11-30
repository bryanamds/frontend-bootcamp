import Link from "next/link";

export default function Navbar() {
	return (
		<nav className="max-lg:collapse bg-base-200 mb-10 sticky top-0 z-50 w-full shadow-sm">
			<input id="navbar-1-toggle" className="peer hidden" type="checkbox" />
			<label
				htmlFor="navbar-1-toggle"
				className="fixed inset-0 hidden max-lg:peer-checked:block"
			></label>
			<div className="collapse-title navbar">
				<div className="navbar-start">
					<label htmlFor="navbar-1-toggle" className="btn btn-ghost lg:hidden">
						<svg
							aria-label="Menu"
							xmlns="http://www.w3.org/2000/svg"
							className="h-5 w-5"
							fill="none"
							viewBox="0 0 24 24"
							stroke="currentColor"
						>
							<path
								strokeLinecap="round"
								strokeLinejoin="round"
								strokeWidth="2"
								d="M4 6h16M4 12h8m-8 6h16"
							/>
						</svg>
					</label>
					<Link href="/" className="btn btn-ghost text-xl">
						Home
					</Link>
				</div>
				<div className="navbar-center hidden lg:flex">
					<ul className="menu menu-horizontal px-1">
						<li>
							<Link href="/details">Details</Link>
						</li>
						<li>
							<Link href="/posts">Posts</Link>
						</li>
					</ul>
				</div>
				<div className="navbar-end flex gap-4">
					<Link href="/register" className="btn">
						Register
					</Link>
					<Link href="/login" className="btn">
						Login
					</Link>

					<a
						className="btn btn-neutral"
						href="https://github.com/bryanamds/frontend-bootcamp/tree/main/assignment-others"
					>
						Repo
					</a>
				</div>
			</div>

			<div className="collapse-content lg:hidden z-1">
				<ul className="menu">
					<li>
						<Link href="/details">Details</Link>
					</li>
					<li>
						<Link href="/posts">Posts</Link>
					</li>
				</ul>
			</div>
		</nav>
	);
}
