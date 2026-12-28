import { useEffect, useState } from "react";
import { browser } from "wxt/browser";
import type { Channel, ChannelNames, ChannelSpeeds } from "@/utils/types";
import ChannelList from "./ChannelList";
import SpeedInput, { MAX_SPEED, MIN_SPEED } from "./SpeedInput";

export default function App() {
	const [speed, setSpeed] = useState(1);
	const [defaultSpeed, setDefaultSpeed] = useState(1);
	const [channelSpeeds, setChannelSpeeds] = useState<ChannelSpeeds>({});
	const [channelNames, setChannelNames] = useState<ChannelNames>({});
	const [showList, setShowList] = useState(false);
	const [musicOverride, setMusicOverride] = useState(true);
	const [isMusic, setIsMusic] = useState(false);
	const [channel, setChannel] = useState<Channel | null>(null);
	const [tabId, setTabId] = useState<number>();

	useEffect(() => {
		const load = async () => {
			const stored = await browser.storage.local.get([
				"defaultSpeed",
				"channelSpeeds",
				"channelNames",
				"musicOverride",
			]);
			const savedDefault = Number(stored.defaultSpeed ?? 1);
			setDefaultSpeed(savedDefault);
			setSpeed(savedDefault);
			setChannelSpeeds((stored.channelSpeeds ?? {}) as ChannelSpeeds);
			setChannelNames((stored.channelNames ?? {}) as ChannelNames);
			setMusicOverride(stored.musicOverride !== false);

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
				setIsMusic(state.isMusic);
				setTabId(tab.id);
			} catch {
				// The active tab is not a YouTube page
			}
		};

		load();
	}, []);

	const channelSpeed = channel ? channelSpeeds[channel.id] : undefined;
	// While true, the current video's default is 1× whatever else is saved
	const playingAsMusic = isMusic && musicOverride;

	const updateSpeed = (value: number) => {
		setSpeed(value);
		if (tabId !== undefined) {
			browser.tabs.sendMessage(tabId, { type: "setSpeed", speed: value });
		}
	};

	const updateDefaultSpeed = (value: number) => {
		setDefaultSpeed(value);
		// A channel with its own default is not affected by the global one
		if (channelSpeed === undefined && !playingAsMusic) setSpeed(value);
		browser.storage.local.set({ defaultSpeed: value });
	};

	// Passing undefined removes the channel's own default
	const updateChannelSpeed = (id: string, value: number | undefined) => {
		const next = { ...channelSpeeds };
		if (value === undefined) delete next[id];
		else next[id] = value;

		setChannelSpeeds(next);
		if (id === channel?.id && !playingAsMusic) {
			setSpeed(value ?? defaultSpeed);
		}
		browser.storage.local.set({ channelSpeeds: next });
	};

	// Saves the name too, so the channel can be recognised in the list
	const updateCurrentChannelSpeed = (value: number | undefined) => {
		if (!channel) return;

		if (value !== undefined) {
			const names = { ...channelNames, [channel.id]: channel.name };
			setChannelNames(names);
			browser.storage.local.set({ channelNames: names });
		}
		updateChannelSpeed(channel.id, value);
	};

	const updateMusicOverride = (enabled: boolean) => {
		setMusicOverride(enabled);
		const otherwise = channelSpeed ?? defaultSpeed;
		// Matches the content script, which only reacts if the default changes
		if (isMusic && otherwise !== 1) setSpeed(enabled ? 1 : otherwise);
		browser.storage.local.set({ musicOverride: enabled });
	};

	// The channel list replaces the whole popup while it is open
	if (showList) {
		return (
			<main>
				<button type="button" onClick={() => setShowList(false)}>
					← Back
				</button>

				<ChannelList
					channelSpeeds={channelSpeeds}
					channelNames={channelNames}
					onChange={updateChannelSpeed}
				/>
			</main>
		);
	}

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
			<label className="checkbox">
				<input
					type="checkbox"
					checked={musicOverride}
					onChange={(e) => updateMusicOverride(e.target.checked)}
				/>
				Play music videos at 1×
			</label>

			{channel && (
				<>
					<label className="checkbox">
						<input
							type="checkbox"
							checked={channelSpeed !== undefined}
							onChange={(e) =>
								updateCurrentChannelSpeed(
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
							onChange={updateCurrentChannelSpeed}
						/>
					)}
				</>
			)}

			<button type="button" onClick={() => setShowList(true)}>
				Show all channels
			</button>
		</main>
	);
}
