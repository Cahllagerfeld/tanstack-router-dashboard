import {
	useFormatForAria,
	useFormatForDisplay,
	useHotkey,
} from "@tanstack/react-hotkeys";
import { useMatch } from "@tanstack/react-router";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";

import { appHotkeys } from "@/app/navigation/app-hotkeys";
import { useKeyboardShortcutsEnabled } from "@/features/keyboard-shortcuts/ui";
import { m } from "@/paraglide/messages";
import { IconSwap } from "@/shared/components/icon-swap";
import { Button } from "@/shared/ui/button";
import { Kbd } from "@/shared/ui/kbd";
import { Separator } from "@/shared/ui/separator";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/shared/ui/tooltip";

import { useSettingsSidebar } from "./use-settings-sidebar";

const toggleHotkey = appHotkeys["settings.toggle-sidebar"];

/** Opens and closes the settings sidebar from the app header, on settings pages only. */
export function SettingsSidebarToggle() {
	const settingsMatch = useMatch({
		from: "/(private)/_sidebar/settings",
		shouldThrow: false,
	});

	return settingsMatch ? <Toggle /> : null;
}

/** The shortcut does what the button does, so it exists only with the button. */
function Toggle() {
	const { open, toggle } = useSettingsSidebar();
	const { enabled: hotkeysEnabled } = useKeyboardShortcutsEnabled();
	const formatForAria = useFormatForAria();
	const formatForDisplay = useFormatForDisplay();
	const label = m.keyboard_shortcuts_toggle_settings_sidebar();

	useHotkey(toggleHotkey, toggle, { enabled: hotkeysEnabled });

	return (
		<>
			<Tooltip>
				<TooltipTrigger
					render={
						<Button
							variant="ghost"
							size="icon-sm"
							className="-ml-1"
							onClick={toggle}
							aria-label={label}
							aria-expanded={open}
							aria-keyshortcuts={
								hotkeysEnabled
									? formatForAria(toggleHotkey.defaultHotkey)
									: undefined
							}
						/>
					}
				>
					<IconSwap swapKey={open ? "close" : "open"}>
						{open ? (
							<PanelLeftClose aria-hidden="true" />
						) : (
							<PanelLeftOpen aria-hidden="true" />
						)}
					</IconSwap>
				</TooltipTrigger>
				<TooltipContent side="bottom">
					{label}
					{hotkeysEnabled && (
						<Kbd aria-hidden="true">
							{formatForDisplay(toggleHotkey.defaultHotkey)}
						</Kbd>
					)}
				</TooltipContent>
			</Tooltip>
			<Separator
				orientation="vertical"
				className="mr-2 h-4 data-vertical:self-center"
			/>
		</>
	);
}
