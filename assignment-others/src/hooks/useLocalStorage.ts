"use client";

import { useEffect, useState, type SetStateAction } from "react";

export function useLocalStorage<T>(
	key: string,
	initialValue: T,
): [T, (value: SetStateAction<T>) => void] {
	const [value, setValue] = useState<T>(() => {
		try {
			const storedValue = localStorage.getItem(key);
			return storedValue ? JSON.parse(storedValue) : initialValue;
		} catch {
			return initialValue;
		}
	});

	useEffect(() => {
		try {
			localStorage.setItem(key, JSON.stringify(value));
		} catch (error) {
			console.error("Could not save to localStorage:", error);
		}
	}, [key, value]);

	return [value, setValue];
}
