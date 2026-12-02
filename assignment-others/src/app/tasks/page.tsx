"use client";

import { useEffect, useMemo, useState, SubmitEvent } from "react";
import { addDoc, collection, deleteDoc, doc, onSnapshot, updateDoc } from "firebase/firestore";
import EditTaskModal from "@/components/EditTaskModal";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { db } from "@/lib/firebase";

interface Task {
	id: string;
	name: string;
}

type SortOrder = "asc" | "desc";

const tasksCollection = collection(db, "tasks");

export default function TasksPage() {
	const [tasks, setTasks] = useState<Task[]>([]);
	const [sortOrder, setSortOrder] = useLocalStorage<SortOrder>("tasks-sort-order", "asc");
	const [newTaskName, setNewTaskName] = useState("");
	const [loading, setLoading] = useState(true);
	const [addingTask, setAddingTask] = useState(false);
	const [deletingTaskId, setDeletingTaskId] = useState<string | null>(null);
	const [editingTask, setEditingTask] = useState<Task | null>(null);
	const [error, setError] = useState("");

	const sortedTasks = useMemo(
		() =>
			[...tasks].sort((a, b) => {
				const result = a.name.localeCompare(b.name, undefined, {
					sensitivity: "base",
				});
				return sortOrder === "asc" ? result : -result;
			}),
		[tasks, sortOrder],
	);

	useEffect(() => {
		return onSnapshot(
			tasksCollection,
			(snapshot) => {
				const records = snapshot.docs.map((item) => ({
					id: item.id,
					name: item.data().name,
				}));

				const validTasks = records.filter(
					(task): task is Task => typeof task.name === "string",
				);

				setTasks(validTasks);
				setError(
					validTasks.length !== records.length ? "Some tasks have invalid names." : "",
				);
				setLoading(false);
			},
			(error) => {
				console.error(error);
				setError("Could not load tasks. Please try again later.");
				setLoading(false);
			},
		);
	}, []);

	async function handleAddTask(event: SubmitEvent<HTMLFormElement>) {
		event.preventDefault();

		const name = newTaskName.trim();
		if (!name) return;

		setAddingTask(true);
		setError("");

		try {
			await addDoc(tasksCollection, { name });
			setNewTaskName("");
		} catch (error) {
			console.error(error);
			setError("Could not add the task. Please try again.");
		} finally {
			setAddingTask(false);
		}
	}

	async function handleDeleteTask(id: string) {
		setDeletingTaskId(id);
		setError("");

		try {
			await deleteDoc(doc(db, "tasks", id));
		} catch (error) {
			console.error(error);
			setError("Could not delete the task. Please try again.");
		} finally {
			setDeletingTaskId(null);
		}
	}

	async function handleUpdateTask(name: string) {
		if (!editingTask) return;

		try {
			await updateDoc(doc(db, "tasks", editingTask.id), {
				name: name.trim(),
			});
			setEditingTask(null);
		} catch (error) {
			console.error(error);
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
				<div className="flex flex-wrap items-center justify-between gap-3 border-b border-base-300 px-4 py-4 sm:px-6">
					<h2 className="text-lg font-semibold">Your tasks</h2>

					<div className="flex items-center gap-3">
						<label className="flex items-center gap-2 text-sm">
							<span>Sort</span>
							<select
								className="select select-bordered select-sm"
								value={sortOrder}
								onChange={(event) => setSortOrder(event.target.value as SortOrder)}
								aria-label="Sort tasks"
							>
								<option value="asc">A to Z</option>
								<option value="desc">Z to A</option>
							</select>
						</label>

						<span className="badge badge-ghost">{tasks.length}</span>
					</div>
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
									<td colSpan={3} className="py-10 text-center">
										<span className="loading loading-spinner loading-md mr-2" />
										Loading tasks...
									</td>
								</tr>
							) : sortedTasks.length === 0 ? (
								<tr>
									<td colSpan={3} className="py-10 text-center">
										No tasks yet. Add one above to get started.
									</td>
								</tr>
							) : (
								sortedTasks.map((task, index) => (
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
												>
													Update
												</button>

												<button
													type="button"
													className="btn btn-sm btn-error btn-outline"
													onClick={() => handleDeleteTask(task.id)}
													disabled={deletingTaskId === task.id}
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
