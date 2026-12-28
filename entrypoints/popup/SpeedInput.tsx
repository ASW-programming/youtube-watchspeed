import { useEffect, useState } from "react";

export const MIN_SPEED = 0.25;
export const MAX_SPEED = 4;

interface SpeedInputProps {
	id: string;
	label: string;
	value: number;
	onChange: (value: number) => void;
}

export default function SpeedInput({
	id,
	label,
	value,
	onChange,
}: SpeedInputProps) {
	const [text, setText] = useState(String(value));

	useEffect(() => setText(String(value)), [value]);

	const update = (next: string) => {
		// Keep the raw text so the field can be cleared and retyped
		setText(next);

		const speed = Number(next);
		if (speed >= MIN_SPEED && speed <= MAX_SPEED) onChange(speed);
	};

	return (
		<>
			<label htmlFor={id}>{label}</label>
			<input
				id={id}
				type="number"
				min={MIN_SPEED}
				max={MAX_SPEED}
				step={0.25}
				value={text}
				onChange={(e) => update(e.target.value)}
			/>
		</>
	);
}
