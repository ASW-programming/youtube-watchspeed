export default defineContentScript({
	matches: ["*://*.youtube.com/*"],
	// Runs in the page's own context, where YouTube's player functions are available
	world: "MAIN",
	main() {
		window.addEventListener("message", (event) => {
			if (
				event.source !== window ||
				event.data?.type !== "watchspeed:set"
			)
				return;

			const speed = Number(event.data.speed);
			const player = document.getElementById("movie_player") as
				| (HTMLElement & { setPlaybackRate?: (rate: number) => void })
				| null;

			// Updates the speed shown in the cogwheel menu
			player?.setPlaybackRate?.(speed);

			// The player may cap the value, so set the exact speed on the video too
			document.querySelectorAll("video").forEach((video) => {
				video.playbackRate = speed;
			});
		});
	},
});
