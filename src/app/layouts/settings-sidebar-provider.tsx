import { type ReactNode, useState } from "react";

import { SettingsSidebarContext } from "./use-settings-sidebar";

export function SettingsSidebarProvider({ children }: { children: ReactNode }) {
	const [open, setOpen] = useState(true);
	const toggle = () => setOpen((previous) => !previous);

	return (
		<SettingsSidebarContext value={{ open, toggle }}>
			{children}
		</SettingsSidebarContext>
	);
}
