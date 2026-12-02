"use client";

import { useEffect, useState, type FormEvent } from "react";
import { addDoc, collection, deleteDoc, doc, onSnapshot, updateDoc } from "firebase/firestore";
import EditTaskModal from "@/components/EditTaskModal";
import { db } from "@/lib/firebase";

interface Task {
	id: string;
	name: string;
}

export default function TasksPage() {
	const [tasks, setTasks] = useState<Task[]>([]);
	const [newTaskName, setNewTaskName] = useState("");
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");
	const [addingTask, setAddingTask] = useState(false);
	const [deletingTaskId, setDeletingTaskId] = useState<string | null>(null);
	const [editingTask, setEditingTask] = useState<Task | null>(null);

	useEffect(() => {
		const unsubscribe = onSnapshot(
			collection(db, "tasks"),
			(snapshot) => {
				const taskRecords = snapshot.docs.map((taskDocument) => ({
					id: taskDocument.id,
					name: taskDocument.data().name,
				}));

				setTasks(taskRecords.filter((task): task is Task => typeof task.name === "string"));
				setError(
					taskRecords.some((task) => typeof task.name !== "string")
						? "Some task records are missing a valid name and could not be displayed."
						: "",
				);
				setLoading(false);
			},
			(snapshotError) => {
				console.error("Could not load tasks from Firestore.", snapshotError);
				setError("Could not load tasks. Please try again later.");
				setLoading(false);
			},
		);

		return unsubscribe;
	}, []);

	async function handleAddTask(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const name = newTaskName.trim();
		if (!name) return;

		setAddingTask(true);
		setError("");
		try {
			await addDoc(collection(db, "tasks"), { name });
			setNewTaskName("");
		} catch (addError) {
			console.error("Could not add task to Firestore.", addError);
			setError("Could not add the task. Please try again.");
		} finally {
			setAddingTask(false);
		}
	}

	async function handleDeleteTask(taskId: string) {
		setDeletingTaskId(taskId);
		setError("");
		try {
			await deleteDoc(doc(db, "tasks", taskId));
		} catch (deleteError) {
			console.error("Could not delete task from Firestore.", deleteError);
			setError("Could not delete the task. Please try again.");
		} finally {
			setDeletingTaskId(null);
		}
	}

	async function handleUpdateTask(name: string) {
		if (!editingTask) return;

		try {
			await updateDoc(doc(db, "tasks", editingTask.id), { name: name.trim() });
			setEditingTask(null);
		} catch (updateError) {
			console.error("Could not update task in Firestore.", updateError);
			throw new Error("Could not update the task. Please try again.");
		}
	}

	return (
		<main className="mx-auto w-full max-w-5xl py-8 sm:py-12">
			<form
				onSubmit={handleAddTask}
				className="mb-8 flex flex-col gap-3 rounded-box border border-base-300 bg-base-200 p-4 sm:flex-row sm:items-end sm:p-6"
			>
				<label className="form-control min-w-0 flex-1">
					<span className="label-text mb-2 font-medium">Task name</span>
					<input
						className="input input-bordered w-full bg-base-100"
						type="text"
						placeholder="What do you need to do?"
						value={newTaskName}
						onChange={(event) => setNewTaskName(event.target.value)}
						required
					/>
				</label>
				<button
					className="btn btn-primary w-full sm:w-auto"
					type="submit"
					disabled={addingTask || !newTaskName.trim()}
				>
					{addingTask ? "Adding..." : "Add task"}
				</button>
			</form>

			{error && (
				<p role="alert" className="alert alert-error mb-4">
					{error}
				</p>
			)}

			<section
				aria-label="Task list"
				className="overflow-hidden rounded-box border border-base-300 bg-base-100 shadow-sm"
			>
				<div className="flex items-center justify-between gap-3 border-b border-base-300 px-4 py-4 sm:px-6">
					<h2 className="text-lg font-semibold">Your tasks</h2>
					<span className="badge badge-ghost">{tasks.length}</span>
				</div>
				<div className="overflow-x-auto">
					<table className="table min-w-lg">
						<thead>
							<tr>
								<th className="w-16">#</th>
								<th>Task name</th>
								<th className="w-48 text-right">Actions</th>
							</tr>
						</thead>
						<tbody>
							{loading ? (
								<tr>
									<td
										colSpan={3}
										className="py-10 text-center text-base-content/70"
									>
										<span className="loading loading-spinner loading-md mr-2 align-middle" />
										Loading tasks...
									</td>
								</tr>
							) : tasks.length === 0 ? (
								<tr>
									<td
										colSpan={3}
										className="py-10 text-center text-base-content/70"
									>
										No tasks yet. Add one above to get started.
									</td>
								</tr>
							) : (
								tasks.map((task, index) => (
									<tr key={task.id}>
										<th className="font-normal text-base-content/60">
											{index + 1}
										</th>
										<td className="max-w-0 wrap-break-word font-medium">
											{task.name}
										</td>
										<td>
											<div className="flex justify-end gap-2">
												<button
													type="button"
													className="btn btn-sm btn-outline"
													onClick={() => setEditingTask(task)}
													aria-label={`Update ${task.name}`}
												>
													Update
												</button>
												<button
													type="button"
													className="btn btn-sm btn-error btn-outline"
													onClick={() => handleDeleteTask(task.id)}
													disabled={deletingTaskId === task.id}
													aria-label={`Delete ${task.name}`}
												>
													{deletingTaskId === task.id
														? "Deleting..."
														: "Delete"}
												</button>
											</div>
										</td>
									</tr>
								))
							)}
						</tbody>
					</table>
				</div>
			</section>

			{editingTask && (
				<EditTaskModal
					taskName={editingTask.name}
					onClose={() => setEditingTask(null)}
					onSubmit={handleUpdateTask}
				/>
			)}
		</main>
	);
}
