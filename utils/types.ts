export interface Channel {
	id: string;
	name: string;
}

// Channel ID -> default speed for that channel
export type ChannelSpeeds = Record<string, number>;

// Channel ID → channel name
export type ChannelNames = Record<string, string>;
