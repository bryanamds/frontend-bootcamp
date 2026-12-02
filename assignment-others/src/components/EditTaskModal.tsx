"use client";

import { useEffect, useState, type FormEvent } from "react";

interface EditTaskModalProps {
	taskName: string;
	onClose: () => void;
	onSubmit: (name: string) => Promise<void>;
}

export default function EditTaskModal({ taskName, onClose, onSubmit }: EditTaskModalProps) {
	const [name, setName] = useState(taskName);
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState("");

	useEffect(() => {
		function handleKeyDown(event: KeyboardEvent) {
			if (event.key === "Escape" && !saving) onClose();
		}

		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [onClose, saving]);

	async function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const trimmedName = name.trim();
		if (!trimmedName) {
			setError("Task name cannot be empty.");
			return;
		}

		setSaving(true);
		setError("");
		try {
			await onSubmit(trimmedName);
		} catch {
			setError("Could not update the task. Please try again.");
		} finally {
			setSaving(false);
		}
	}

	return (
		<div
			className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
			onMouseDown={(event) => {
				if (event.target === event.currentTarget && !saving) onClose();
			}}
		>
			<section
				role="dialog"
				aria-modal="true"
				aria-labelledby="edit-task-title"
				className="w-full max-w-md rounded-box bg-base-100 p-5 shadow-xl sm:p-6"
			>
				<h2 id="edit-task-title" className="text-xl font-bold">
					Update task
				</h2>
				<p className="mt-1 text-sm text-base-content/70">Change the name of this task.</p>
				<form onSubmit={handleSubmit} className="mt-5 space-y-4">
					<label className="form-control">
						<span className="label-text mb-2 font-medium">Task name</span>
						<input
							className="input input-bordered w-full"
							type="text"
							value={name}
							onChange={(event) => setName(event.target.value)}
							autoFocus
							required
						/>
					</label>
					{error && (
						<p role="alert" className="text-sm text-error">
							{error}
						</p>
					)}
					<div className="flex flex-col-reverse justify-end gap-2 sm:flex-row">
						<button
							type="button"
							className="btn btn-ghost"
							onClick={onClose}
							disabled={saving}
						>
							Cancel
						</button>
						<button
							type="submit"
							className="btn btn-primary"
							disabled={saving || !name.trim()}
						>
							{saving ? "Saving..." : "Save changes"}
						</button>
					</div>
				</form>
			</section>
		</div>
	);
}
