import { useEffect, useState } from "react";
import { browser } from "wxt/browser";

export default function App() {
	const [speed, setSpeed] = useState(1);

	useEffect(() => {
		browser.storage.local.get("speed").then((stored) => {
			setSpeed(Number(stored.speed ?? 1));
		});
	}, []);

	const updateSpeed = (value: number) => {
		setSpeed(value);
		browser.storage.local.set({ speed: value });
	};

	return (
		<main>
			<label htmlFor="speed">Speed: {speed.toFixed(2)}×</label>
			<input
				id="speed"
				type="range"
				min={0.25}
				max={4}
				step={0.25}
				value={speed}
				onChange={(e) => updateSpeed(Number(e.target.value))}
			/>
		</main>
	);
}
