export interface Channel {
	id: string;
	name: string;
}

// Channel ID -> default speed for that channel
export type ChannelSpeeds = Record<string, number>;
