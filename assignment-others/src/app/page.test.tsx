import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import Page from "./page";

describe("Page", () => {
	beforeEach(() => {
		global.fetch = jest.fn(() =>
			Promise.resolve({
				json: () =>
					Promise.resolve({
						setup: "Why did the chicken cross the road?",
						delivery: "To get to the other side.",
					}),
			}),
		) as jest.Mock;
	});

	afterEach(() => {
		jest.restoreAllMocks();
	});

	it("renders a heading", async () => {
		render(<Page />);

		const heading = await screen.findByRole("heading", { level: 1 });

		expect(heading).toBeInTheDocument();
	});
});
