import type { ChannelNames, ChannelSpeeds } from "@/utils/types";
import SpeedInput from "./SpeedInput";

interface ChannelListProps {
	channelSpeeds: ChannelSpeeds;
	channelNames: ChannelNames;
	onChange: (id: string, value: number | undefined) => void;
}

export default function ChannelList({
	channelSpeeds,
	channelNames,
	onChange,
}: ChannelListProps) {
	const channels = Object.entries(channelSpeeds)
		.map(([id, speed]) => ({ id, speed, name: channelNames[id] ?? id }))
		.sort((a, b) => a.name.localeCompare(b.name));

	if (channels.length === 0) {
		return <p className="empty">No channels have their own speed yet.</p>;
	}

	return (
		<ul className="channel-list">
			{channels.map(({ id, speed, name }) => (
				<li key={id}>
					<SpeedInput
						id={`speed-${id}`}
						label={name}
						value={speed}
						onChange={(value) => onChange(id, value)}
					/>
					<button
						type="button"
						className="remove"
						aria-label={`Remove ${name}`}
						onClick={() => onChange(id, undefined)}>
						✕
					</button>
				</li>
			))}
		</ul>
	);
}
