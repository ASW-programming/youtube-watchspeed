export default defineContentScript({
	matches: ["*://*.youtube.com/*"],
	// Runs in the page's own context, where YouTube's player functions are available
	world: "MAIN",
	main() {
		type Player = HTMLElement & {
			setPlaybackRate?: (rate: number) => void;
			getPlayerResponse?: () =>
				| {
						videoDetails?: {
							videoId?: string;
							channelId?: string;
							author?: string;
						};
						microformat?: {
							playerMicroformatRenderer?: { category?: string };
						};
				  }
				| undefined;
		};

		const getPlayer = () =>
			document.getElementById(
				location.pathname.startsWith("/shorts/")
					? "shorts-player"
					: "movie_player",
			) as Player | null;

		// Tell the content script which video and channel the player has loaded
		const reportVideo = () => {
			const response = getPlayer()?.getPlayerResponse?.();
			const details = response?.videoDetails;
			if (!details?.videoId || !details.channelId) return;

			window.postMessage(
				{
					type: "watchspeed:video",
					videoId: details.videoId,
					isMusic:
						response?.microformat?.playerMicroformatRenderer
							?.category === "Music",
					channel: {
						id: details.channelId,
						name: details.author ?? "",
					},
				},
				location.origin,
			);
		};

		document.addEventListener("loadedmetadata", reportVideo, true);
		document.addEventListener("play", reportVideo, true);
		// Player data can arrive after the video events, so check regularly too
		window.setInterval(reportVideo, 500);

		window.addEventListener("message", (event) => {
			if (
				event.source !== window ||
				event.data?.type !== "watchspeed:set"
			)
				return;

			const speed = Number(event.data.speed);

			// Updates the speed shown in the cogwheel menu
			getPlayer()?.setPlaybackRate?.(speed);

			// The player may cap the value, so set the exact speed on the video too
			document.querySelectorAll("video").forEach((video) => {
				video.playbackRate = speed;
			});
		});
	},
});
