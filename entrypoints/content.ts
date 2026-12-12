import { browser } from "wxt/browser";

export default defineContentScript({
	matches: ["*://*.youtube.com/*"],
	async main() {
		const stored = await browser.storage.local.get("speed");
		let speed = Number(stored.speed ?? 1);

		const apply = () => {
			document.querySelectorAll("video").forEach((video) => {
				video.playbackRate = speed;
			});
		};

		// Capture phase also catches videos added later during in-page navigation
		document.addEventListener("loadedmetadata", apply, true);
		document.addEventListener("play", apply, true);

		browser.storage.onChanged.addListener((changes) => {
			if (changes.speed) {
				speed = Number(changes.speed.newValue);
				apply();
			}
		});

		apply();
	},
});
