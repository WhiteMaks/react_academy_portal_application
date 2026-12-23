import React, {FC, ReactNode, SyntheticEvent, useState} from "react";

export type DisclosureProps = {
	title: string;
	children: ReactNode;
	id?: string;
	open?: boolean;
	defaultOpen?: boolean;
	onOpenChange?: (open: boolean) => void;
};

const Disclosure: FC<DisclosureProps> = ({
	title,
	children,
	id,
	open,
	defaultOpen,
	onOpenChange
}) => {
	const isControlled = open !== undefined;
	const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen ?? false);
	const isOpen = isControlled ? open : uncontrolledOpen;

	const handleToggle = (event: SyntheticEvent<HTMLDetailsElement>) => {
		const next = event.currentTarget.open;
		if (isControlled) {
			onOpenChange?.(next);
		} else {
			setUncontrolledOpen(next);
		}
	};

	return (
		<details
			id={id}
			className="academy-disclosure"
			open={isOpen}
			onToggle={handleToggle}
		>
			<summary className="academy-disclosure__summary">
				<span className="academy-disclosure__title">{title}</span>
				<span className="academy-disclosure__chevron" aria-hidden="true" />
			</summary>
			<div className="academy-disclosure__body">{children}</div>
		</details>
	);
};

export default Disclosure;