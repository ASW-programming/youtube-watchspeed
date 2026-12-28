import { browser } from "wxt/browser";
import type { Channel, ChannelNames, ChannelSpeeds } from "@/utils/types";

export default defineContentScript({
	matches: ["*://*.youtube.com/*"],
	async main() {
		const stored = await browser.storage.local.get([
			"defaultSpeed",
			"channelSpeeds",
			"musicOverride",
		]);
		let defaultSpeed = Number(stored.defaultSpeed ?? 1);
		let channelSpeeds = (stored.channelSpeeds ?? {}) as ChannelSpeeds;
		// On unless the user has switched it off
		let musicOverride = stored.musicOverride !== false;
		let isMusic = false;
		let channel: Channel | null = null;
		let videoId: string | null = null;
		let speed = defaultSpeed;
		let lastSpeedInput = 0;

		// Music plays at 1×. Otherwise the channel's own default wins over the global one
		const getDefaultSpeed = () => {
			if (musicOverride && isMusic) return 1;
			return (channel && channelSpeeds[channel.id]) || defaultSpeed;
		};

		const apply = () => {
			document.querySelectorAll("video").forEach((video) => {
				video.playbackRate = speed;
			});
			window.postMessage(
				{ type: "watchspeed:set", speed },
				location.origin,
			);
		};

		// Fills in names for channels that were saved without one
		const rememberChannelName = async () => {
			if (!channel?.name || !channelSpeeds[channel.id]) return;

			const { id, name } = channel;
			const stored = await browser.storage.local.get("channelNames");
			const names = (stored.channelNames ?? {}) as ChannelNames;
			if (names[id] === name) return;

			await browser.storage.local.set({
				channelNames: { ...names, [id]: name },
			});
		};

		// A new video ID means a new video. Ads keep the same ID, so they don't reset the speed
		window.addEventListener("message", (event) => {
			if (
				event.source !== window ||
				event.data?.type !== "watchspeed:video"
			)
				return;

			// The category can arrive after the first report of a video
			const sameVideo = event.data.videoId === videoId;
			if (sameVideo && (isMusic || !event.data.isMusic)) return;

			videoId = event.data.videoId;
			isMusic = event.data.isMusic;
			channel = event.data.channel;
			speed = getDefaultSpeed();
			apply();
			rememberChannelName();
		});

		// Remember when the user touches YouTube's own speed controls
		const trackSpeedInput = (event: Event) => {
			const inMenu =
				event.target instanceof Element &&
				event.target.closest(".ytp-settings-menu");
			const isShortcut =
				event instanceof KeyboardEvent &&
				(event.key === "<" || event.key === ">");

			if (inMenu || isShortcut) lastSpeedInput = Date.now();
		};

		for (const type of ["click", "input", "keydown", "pointerup"]) {
			document.addEventListener(type, trackSpeedInput, true);
		}

		// Only adopt rate changes made by the user, not YouTube's own resets
		document.addEventListener(
			"ratechange",
			(event) => {
				if (!(event.target instanceof HTMLVideoElement)) return;
				if (Date.now() - lastSpeedInput > 1000) return;

				speed = event.target.playbackRate;
			},
			true,
		);

		// Capture phase also catches videos added later during in-page navigation
		document.addEventListener("loadedmetadata", apply, true);
		document.addEventListener("play", apply, true);

		browser.storage.onChanged.addListener((changes) => {
			if (
				!changes.defaultSpeed &&
				!changes.channelSpeeds &&
				!changes.musicOverride
			)
				return;

			const previous = getDefaultSpeed();

			if (changes.defaultSpeed) {
				defaultSpeed = Number(changes.defaultSpeed.newValue);
			}
			if (changes.channelSpeeds) {
				channelSpeeds = (changes.channelSpeeds.newValue ??
					{}) as ChannelSpeeds;
			}

			if (changes.musicOverride) {
				musicOverride = changes.musicOverride.newValue !== false;
			}

			// Leave the current video alone if its default didn't change
			if (getDefaultSpeed() !== previous) {
				speed = getDefaultSpeed();
				apply();
			}
		});

		browser.runtime.onMessage.addListener(
			(message, _sender, sendResponse) => {
				if (message.type === "setSpeed") {
					speed = Number(message.speed);
					apply();
				}
				if (message.type === "getState") {
					sendResponse({ speed, channel, isMusic });
				}
			},
		);

		apply();
	},
});
