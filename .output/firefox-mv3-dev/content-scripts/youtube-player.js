(function() {
	// node_modules/wxt/dist/utils/define-content-script.mjs
	function defineContentScript(definition) {
		return definition;
	}
	// entrypoints/youtube-player.content.ts
	var youtube_player_content_default = defineContentScript({
		matches: ["*://*.youtube.com/*"],
		world: "MAIN",
		main() {
			window.addEventListener("message", (event) => {
				if (event.source !== window || event.data?.type !== "watchspeed:set") return;
				const speed = Number(event.data.speed);
				document.getElementById("movie_player")?.setPlaybackRate?.(speed);
				document.querySelectorAll("video").forEach((video) => {
					video.playbackRate = speed;
				});
			});
		}
	});
	// \0virtual:wxt-content-script-main-world-entrypoint?E:/Programming/youtube-watchspeed/entrypoints/youtube-player.content.ts
	function print(method, ...args) {
		if (typeof args[0] === "string") method(`[wxt] ${args.shift()}`, ...args);
		else method("[wxt]", ...args);
	}
	/** Wrapper around `console` with a "[wxt]" prefix */
	var logger = {
		debug: (...args) => print(console.debug, ...args),
		log: (...args) => print(console.log, ...args),
		warn: (...args) => print(console.warn, ...args),
		error: (...args) => print(console.error, ...args)
	};
	return (async () => {
		try {
			return await youtube_player_content_default.main();
		} catch (err) {
			logger.error(`The content script "youtube-player" crashed on startup!`, err);
			throw err;
		}
	})();
})();

//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoieW91dHViZS1wbGF5ZXIuanMiLCJuYW1lcyI6W10sInNvdXJjZXMiOlsiLi4vLi4vLi4vbm9kZV9tb2R1bGVzL3d4dC9kaXN0L3V0aWxzL2RlZmluZS1jb250ZW50LXNjcmlwdC5tanMiLCIuLi8uLi8uLi9lbnRyeXBvaW50cy95b3V0dWJlLXBsYXllci5jb250ZW50LnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8vI3JlZ2lvbiBzcmMvdXRpbHMvZGVmaW5lLWNvbnRlbnQtc2NyaXB0LnRzXG5mdW5jdGlvbiBkZWZpbmVDb250ZW50U2NyaXB0KGRlZmluaXRpb24pIHtcblx0cmV0dXJuIGRlZmluaXRpb247XG59XG4vLyNlbmRyZWdpb25cbmV4cG9ydCB7IGRlZmluZUNvbnRlbnRTY3JpcHQgfTtcbiIsImV4cG9ydCBkZWZhdWx0IGRlZmluZUNvbnRlbnRTY3JpcHQoe1xyXG5cdG1hdGNoZXM6IFtcIio6Ly8qLnlvdXR1YmUuY29tLypcIl0sXHJcblx0Ly8gUnVucyBpbiB0aGUgcGFnZSdzIG93biBjb250ZXh0LCB3aGVyZSBZb3VUdWJlJ3MgcGxheWVyIGZ1bmN0aW9ucyBhcmUgYXZhaWxhYmxlXHJcblx0d29ybGQ6IFwiTUFJTlwiLFxyXG5cdG1haW4oKSB7XHJcblx0XHR3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcihcIm1lc3NhZ2VcIiwgKGV2ZW50KSA9PiB7XHJcblx0XHRcdGlmIChcclxuXHRcdFx0XHRldmVudC5zb3VyY2UgIT09IHdpbmRvdyB8fFxyXG5cdFx0XHRcdGV2ZW50LmRhdGE/LnR5cGUgIT09IFwid2F0Y2hzcGVlZDpzZXRcIlxyXG5cdFx0XHQpXHJcblx0XHRcdFx0cmV0dXJuO1xyXG5cclxuXHRcdFx0Y29uc3Qgc3BlZWQgPSBOdW1iZXIoZXZlbnQuZGF0YS5zcGVlZCk7XHJcblx0XHRcdGNvbnN0IHBsYXllciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKFwibW92aWVfcGxheWVyXCIpIGFzXHJcblx0XHRcdFx0fCAoSFRNTEVsZW1lbnQgJiB7IHNldFBsYXliYWNrUmF0ZT86IChyYXRlOiBudW1iZXIpID0+IHZvaWQgfSlcclxuXHRcdFx0XHR8IG51bGw7XHJcblxyXG5cdFx0XHQvLyBVcGRhdGVzIHRoZSBzcGVlZCBzaG93biBpbiB0aGUgY29nd2hlZWwgbWVudVxyXG5cdFx0XHRwbGF5ZXI/LnNldFBsYXliYWNrUmF0ZT8uKHNwZWVkKTtcclxuXHJcblx0XHRcdC8vIFRoZSBwbGF5ZXIgbWF5IGNhcCB0aGUgdmFsdWUsIHNvIHNldCB0aGUgZXhhY3Qgc3BlZWQgb24gdGhlIHZpZGVvIHRvb1xyXG5cdFx0XHRkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsKFwidmlkZW9cIikuZm9yRWFjaCgodmlkZW8pID0+IHtcclxuXHRcdFx0XHR2aWRlby5wbGF5YmFja1JhdGUgPSBzcGVlZDtcclxuXHRcdFx0fSk7XHJcblx0XHR9KTtcclxuXHR9LFxyXG59KTtcclxuIl0sImlnbm9yZUxpc3QiOlswXSwibWFwcGluZ3MiOiI7O0NBQ0EsU0FBUyxvQkFBb0IsWUFBWTtFQUN4QyxPQUFPO0NBQ1I7O0NDSEEsSUFBQSxpQ0FBZSxvQkFBb0I7RUFDbEMsU0FBUyxDQUFDLHFCQUFxQjtFQUUvQixPQUFPO0VBQ1AsT0FBTztHQUNOLE9BQU8saUJBQWlCLFlBQVksVUFBVTtJQUM3QyxJQUNDLE1BQU0sV0FBVyxVQUNqQixNQUFNLE1BQU0sU0FBUyxrQkFFckI7SUFFRCxNQUFNLFFBQVEsT0FBTyxNQUFNLEtBQUssS0FBSztJQUN0QixTQUFTLGVBQWUsY0FLdkMsQ0FBQSxFQUFRLGtCQUFrQixLQUFLO0lBRy9CLFNBQVMsaUJBQWlCLE9BQU8sQ0FBQyxDQUFDLFNBQVMsVUFBVTtLQUNyRCxNQUFNLGVBQWU7SUFDdEIsQ0FBQztHQUNGLENBQUM7RUFDRjtDQUNELENBQUMifQ==