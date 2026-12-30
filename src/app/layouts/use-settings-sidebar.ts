import { createContext, use } from "react";

type SettingsSidebar = {
	open: boolean;
	toggle: () => void;
};

export const SettingsSidebarContext = createContext<SettingsSidebar | null>(
	null
);

/** The settings sidebar's open state, shared by the sidebar and its header toggle. */
export function useSettingsSidebar() {
	const sidebar = use(SettingsSidebarContext);
	if (!sidebar) {
		throw new Error(
			"useSettingsSidebar must be used within SettingsSidebarProvider"
		);
	}
	return sidebar;
}
