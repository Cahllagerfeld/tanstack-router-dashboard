import { HotkeysProvider } from "@tanstack/react-hotkeys";
import type { ReactNode } from "react";
import { beforeEach, expect, test, vi } from "vitest";
import { render } from "vitest-browser-react";
import { page, userEvent } from "vitest/browser";

import { appHotkeys } from "@/app/navigation/app-hotkeys";
import { KeyboardShortcutsSetting } from "@/features/keyboard-shortcuts/ui";
import { m } from "@/paraglide/messages";

import { SettingsLayout } from "./settings-layout";
import { SettingsSidebarProvider } from "./settings-sidebar-provider";
import { SettingsSidebarToggle } from "./settings-sidebar-toggle";

const { currentMatch } = vi.hoisted(() => ({ currentMatch: { id: "" } }));

vi.mock("@tanstack/react-router", () => ({
	Link: ({ to, children }: { to: string; children: ReactNode }) => (
		<a href={to}>{children}</a>
	),
	Outlet: () => <KeyboardShortcutsSetting />,
	useMatch: ({ from }: { from: string }) =>
		from === currentMatch.id ? {} : undefined,
	useMatchRoute: () => () => false,
	useNavigate: () => vi.fn(),
}));
vi.mock("@/features/projects/ui", () => ({
	ProjectSelect: () => null,
	useActiveProject: () => ({ projects: [], activeProject: undefined }),
}));

const nav = page.getByRole("navigation", { name: m.settings_nav_label() });
const filter = page.getByRole("searchbox", { name: m.settings_nav_filter() });
const toggle = page.getByRole("button", {
	name: m.keyboard_shortcuts_toggle_settings_sidebar(),
});
const shortcutsSwitch = page.getByRole("switch", {
	name: m.keyboard_shortcuts_setting_label(),
});

beforeEach(() => {
	localStorage.clear();
	currentMatch.id = "/(private)/_sidebar/settings";
});

function renderSettings() {
	return render(
		<HotkeysProvider
			appHotkeys={appHotkeys}
			defaultOptions={{ platform: "mac" }}
		>
			<SettingsSidebarProvider>
				<SettingsSidebarToggle />
				<SettingsLayout />
			</SettingsSidebarProvider>
		</HotkeysProvider>
	);
}

function sidebar() {
	return document.querySelector<HTMLElement>("[data-state][class*='grid']")!;
}

/** Closed content is inert: out of the tab order and the accessibility tree. */
async function expectOpen(open: boolean) {
	await expect.poll(() => sidebar().inert).toBe(!open);
}

async function pressToggle() {
	await userEvent.keyboard("{Meta>}b{/Meta}");
}

test.each([
	["beside the page", 1280, "width"],
	["above the page", 800, "height"],
] as const)(
	"the shortcut slides the sidebar %s closed and open",
	async (_, viewportWidth, dimension) => {
		await page.viewport(viewportWidth, 800);
		await renderSettings();
		await expect.element(nav).toBeInTheDocument();
		const size = () => sidebar().getBoundingClientRect()[dimension];
		const openSize = size();
		expect(openSize).toBeGreaterThan(0);

		await pressToggle();
		await expectOpen(false);
		expect(sidebar().getAnimations()).not.toHaveLength(0);
		await expect.poll(size).toBe(0);

		await pressToggle();
		await expectOpen(true);
		await expect.poll(size).toBe(openSize);
	}
);

test("the shortcut works from the filter, which keeps its text", async () => {
	await renderSettings();
	await filter.fill("mem");

	await pressToggle();
	await expectOpen(false);

	await pressToggle();
	await expectOpen(true);
	await expect.element(filter).toHaveValue("mem");
});

test("the header button closes and opens the sidebar", async () => {
	await renderSettings();
	await expect.element(toggle).toHaveAttribute("aria-expanded", "true");
	await expect.element(toggle).toHaveAttribute("aria-keyshortcuts", "Meta+B");

	await toggle.click();
	await expectOpen(false);
	await expect.element(toggle).toHaveAttribute("aria-expanded", "false");

	await toggle.click();
	await expectOpen(true);
});

test("only the button works while shortcuts are turned off", async () => {
	await renderSettings();
	await shortcutsSwitch.click();
	await expect.element(toggle).not.toHaveAttribute("aria-keyshortcuts");

	await pressToggle();
	await expectOpen(true);

	await toggle.click();
	await expectOpen(false);
});

test("the button and shortcut are absent outside settings", async () => {
	currentMatch.id = "/(private)/_sidebar/infra";
	await renderSettings();
	await expect.element(nav).toBeInTheDocument();
	await expect.element(toggle).not.toBeInTheDocument();

	await pressToggle();
	await expectOpen(true);
});

test("the shortcuts list shows the platform's keys", async () => {
	await renderSettings();

	await expect
		.element(
			page.getByRole("listitem").filter({
				hasText: m.keyboard_shortcuts_toggle_settings_sidebar(),
			})
		)
		.toHaveTextContent(`${m.keyboard_shortcuts_toggle_settings_sidebar()}⌘ B`);
});
