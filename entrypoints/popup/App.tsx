import { useEffect, useState } from "react";
import { browser } from "wxt/browser";
import type { Channel, ChannelSpeeds } from "@/utils/types";

const MIN_SPEED = 0.25;
const MAX_SPEED = 4;

interface SpeedInputProps {
	id: string;
	label: string;
	value: number;
	onChange: (value: number) => void;
}

function SpeedInput({ id, label, value, onChange }: SpeedInputProps) {
	const [text, setText] = useState(String(value));

	useEffect(() => setText(String(value)), [value]);

	const update = (next: string) => {
		// Keep the raw text so the field can be cleared and retyped
		setText(next);

		const speed = Number(next);
		if (speed >= MIN_SPEED && speed <= MAX_SPEED) onChange(speed);
	};

	return (
		<>
			<label htmlFor={id}>{label}</label>
			<input
				id={id}
				type="number"
				min={MIN_SPEED}
				max={MAX_SPEED}
				step={0.25}
				value={text}
				onChange={(e) => update(e.target.value)}
			/>
		</>
	);
}

export default function App() {
	const [speed, setSpeed] = useState(1);
	const [defaultSpeed, setDefaultSpeed] = useState(1);
	const [channelSpeeds, setChannelSpeeds] = useState<ChannelSpeeds>({});
	const [channel, setChannel] = useState<Channel | null>(null);
	const [tabId, setTabId] = useState<number>();

	useEffect(() => {
		const load = async () => {
			const stored = await browser.storage.local.get([
				"defaultSpeed",
				"channelSpeeds",
			]);
			const savedDefault = Number(stored.defaultSpeed ?? 1);
			setDefaultSpeed(savedDefault);
			setSpeed(savedDefault);
			setChannelSpeeds((stored.channelSpeeds ?? {}) as ChannelSpeeds);

			const [tab] = await browser.tabs.query({
				active: true,
				currentWindow: true,
			});
			if (tab?.id === undefined) return;

			try {
				const state = await browser.tabs.sendMessage(tab.id, {
					type: "getState",
				});
				setSpeed(state.speed);
				setChannel(state.channel);
				setTabId(tab.id);
			} catch {
				// The active tab is not a YouTube page
			}
		};

		load();
	}, []);

	const channelSpeed = channel ? channelSpeeds[channel.id] : undefined;

	const updateSpeed = (value: number) => {
		setSpeed(value);
		if (tabId !== undefined) {
			browser.tabs.sendMessage(tabId, { type: "setSpeed", speed: value });
		}
	};

	const updateDefaultSpeed = (value: number) => {
		setDefaultSpeed(value);
		// A channel with its own default is not affected by the global one
		if (channelSpeed === undefined) setSpeed(value);
		browser.storage.local.set({ defaultSpeed: value });
	};

	// Passing undefined removes the channel's own default
	const updateChannelSpeed = (value: number | undefined) => {
		if (!channel) return;

		const next = { ...channelSpeeds };
		if (value === undefined) delete next[channel.id];
		else next[channel.id] = value;

		setChannelSpeeds(next);
		setSpeed(value ?? defaultSpeed);
		browser.storage.local.set({ channelSpeeds: next });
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

			<SpeedInput
				id="default-speed"
				label="Default speed"
				value={defaultSpeed}
				onChange={updateDefaultSpeed}
			/>

			{channel && (
				<>
					<label className="checkbox">
						<input
							type="checkbox"
							checked={channelSpeed !== undefined}
							onChange={(e) =>
								updateChannelSpeed(
									e.target.checked ? speed : undefined,
								)
							}
						/>
						Own default for {channel.name}
					</label>

					{channelSpeed !== undefined && (
						<SpeedInput
							id="channel-speed"
							label="Channel speed"
							value={channelSpeed}
							onChange={updateChannelSpeed}
						/>
					)}
				</>
			)}
		</main>
	);
}
