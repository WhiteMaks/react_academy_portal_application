import React, {forwardRef, ReactNode, useImperativeHandle, useState} from "react";
import Disclosure from "../common/disclosure/Disclosure";

export type AthletePersonalDataDisclosureHandle = {
	open: () => void;
	reset: () => void;
};

export type AthletePersonalDataDisclosureProps = {
	children: ReactNode;
	defaultOpen?: boolean;
	onOpenChange?: (open: boolean) => void;
};

const AthletePersonalDataDisclosure = forwardRef<
	AthletePersonalDataDisclosureHandle,
	AthletePersonalDataDisclosureProps
>(({children, defaultOpen = false, onOpenChange}, ref) => {
	const [open, setOpen] = useState(defaultOpen);

	useImperativeHandle(
		ref,
		() => ({
			open: () => setOpen(true),
			reset: () => setOpen(false)
		}),
		[]
	);

	const handleOpenChange = (next: boolean) => {
		setOpen(next);
		onOpenChange?.(next);
	};

	return (
		<Disclosure
			id="personalDataDisclosure"
			title="Персональные данные"
			open={open}
			onOpenChange={handleOpenChange}
		>
			{children}
		</Disclosure>
	);
});

AthletePersonalDataDisclosure.displayName = "AthletePersonalDataDisclosure";

export default AthletePersonalDataDisclosure;