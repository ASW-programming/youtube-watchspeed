import { defineConfig } from "wxt";

export default defineConfig({
	modules: ["@wxt-dev/module-react"],
	manifestVersion: 3,
	manifest: {
		name: "YouTube WatchSpeed",
		permissions: ["storage"],
		browser_specific_settings: {
			gecko: {
				id: "youtube-watchspeed@example.com",
				data_collection_permissions: { required: ["none"] },
			},
		},
	},
});
