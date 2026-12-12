import { browser } from "wxt/browser";

export default defineContentScript({
	matches: ["*://*.youtube.com/*"],
	async main() {
		const stored = await browser.storage.local.get("defaultSpeed");
		let defaultSpeed = Number(stored.defaultSpeed ?? 1);
		let speed = defaultSpeed;
		let lastUrl = location.href;
		let lastSpeedInput = 0;

		const apply = () => {
			document.querySelectorAll("video").forEach((video) => {
				video.playbackRate = speed;
			});
			window.postMessage(
				{ type: "watchspeed:set", speed },
				location.origin,
			);
		};

		const onVideoEvent = () => {
			// A new URL means a new video. Ads keep the same URL, so they don't reset the speed
			if (location.href !== lastUrl) {
				lastUrl = location.href;
				speed = defaultSpeed;
			}
			apply();
		};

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
				lastUrl = location.href;
			},
			true,
		);

		// Capture phase also catches videos added later during in-page navigation
		document.addEventListener("loadedmetadata", onVideoEvent, true);
		document.addEventListener("play", onVideoEvent, true);

		browser.storage.onChanged.addListener((changes) => {
			if (changes.defaultSpeed) {
				defaultSpeed = Number(changes.defaultSpeed.newValue);
				speed = defaultSpeed;
				apply();
			}
		});

		browser.runtime.onMessage.addListener(
			(message, _sender, sendResponse) => {
				if (message.type === "setSpeed") {
					speed = Number(message.speed);
					lastUrl = location.href;
					apply();
				}
				if (message.type === "getSpeed") {
					sendResponse(speed);
				}
			},
		);

		apply();
	},
});
