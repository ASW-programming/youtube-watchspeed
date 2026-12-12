import { useEffect, useState } from "react";
import { browser } from "wxt/browser";

const MIN_SPEED = 0.25;
const MAX_SPEED = 4;

export default function App() {
	const [speed, setSpeed] = useState(1);
	const [defaultSpeed, setDefaultSpeed] = useState("1");
	const [tabId, setTabId] = useState<number>();

	useEffect(() => {
		const load = async () => {
			const stored = await browser.storage.local.get("defaultSpeed");
			const savedDefault = Number(stored.defaultSpeed ?? 1);
			setDefaultSpeed(String(savedDefault));
			setSpeed(savedDefault);

			const [tab] = await browser.tabs.query({
				active: true,
				currentWindow: true,
			});
			if (tab?.id === undefined) return;

			try {
				const current = await browser.tabs.sendMessage(tab.id, {
					type: "getSpeed",
				});
				setSpeed(Number(current));
				setTabId(tab.id);
			} catch {
				// The active tab is not a YouTube page
			}
		};

		load();
	}, []);

	const updateSpeed = (value: number) => {
		setSpeed(value);
		if (tabId !== undefined) {
			browser.tabs.sendMessage(tabId, { type: "setSpeed", speed: value });
		}
	};

	const updateDefaultSpeed = (text: string) => {
		// Keep the raw text so the field can be cleared and retyped
		setDefaultSpeed(text);

		const value = Number(text);
		if (value >= MIN_SPEED && value <= MAX_SPEED) {
			setSpeed(value);
			browser.storage.local.set({ defaultSpeed: value });
		}
	};

	return (
		<main>
			<label htmlFor="speed">Speed: {speed.toFixed(2)}×</label>
			<input
				id="speed"
				type="range"
				min={MIN_SPEED}
				max={MAX_SPEED}
				step={0.25}
				value={speed}
				disabled={tabId === undefined}
				onChange={(e) => updateSpeed(Number(e.target.value))}
			/>

			<label htmlFor="default-speed">Default speed</label>
			<input
				id="default-speed"
				type="number"
				min={MIN_SPEED}
				max={MAX_SPEED}
				step={0.25}
				value={defaultSpeed}
				onChange={(e) => updateDefaultSpeed(e.target.value)}
			/>
		</main>
	);
}
