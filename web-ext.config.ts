import { defineWebExtConfig } from "wxt";

export default defineWebExtConfig({
	binaries: {
		// Windows
		firefox: "C:\\Program Files\\Mozilla Firefox\\firefox.exe",
		// Mac: "/Applications/Firefox.app/Contents/MacOS/firefox"
		// Linux: "/usr/bin/firefox"
	},
});
