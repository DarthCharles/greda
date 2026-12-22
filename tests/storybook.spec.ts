import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { build } from "vite";
import { Button } from "../src";
import { buildConsumerCss, buildTailwindCss } from "./tailwind-consumer";

const index = JSON.parse(readFileSync("storybook-static/index.json", "utf8"));
const stories = Object.values(index.entries) as { id: string; type: string }[];

async function expectPreviewTheme(page: Page, theme: string, scheme: string) {
  const root = page.locator("html");
  await expect(root).toHaveAttribute("data-theme", theme);
  await expect(root).toHaveAttribute("data-color-scheme", scheme);
}

async function readPrimaryColor(page: Page) {
  return page.evaluate(() => {
    const probe = document.createElement("span");
    probe.style.color = "hsl(var(--primary))";
    document.body.append(probe);
    const color = getComputedStyle(probe).color;
    probe.remove();
    return color;
  });
}

async function mountScopedPortals(page: Page) {
  const bundle = await build({
    configFile: false,
    define: { "process.env.NODE_ENV": JSON.stringify("production") },
    logLevel: "error",
    build: {
      lib: {
        entry: "tests/fixtures/scoped-portals.tsx",
        name: "ScopedPortalsFixture",
        formats: ["iife"],
      },
      write: false,
    },
  });
  if (!Array.isArray(bundle)) throw new Error("Expected a browser fixture bundle.");
  const script = bundle[0]?.output.find((output) => output.type === "chunk");
  if (!script) throw new Error("Missing browser fixture script.");
  await page.setContent("<!doctype html><html lang='en'><title>Scoped portals</title><body></body></html>");
  await page.addStyleTag({ content: await buildConsumerCss() });
  await page.addStyleTag({ content: readFileSync("dist/themes/comal.css", "utf8") });
  await page.addScriptTag({ content: script.code });
}

test("stable Tabs reserve the tallest panel and keep inactive content inert", async ({ page }) => {
  await page.goto("/iframe.html?id=components-tabs--stable-height&viewMode=story");
  const summary = page.getByRole("tab", { name: "Summary" });
  const schedule = page.getByRole("tab", { name: "Schedule" });
  const activePanel = page.getByRole("tabpanel");
  const download = page.getByText("Download schedule");

  await expect(activePanel).toHaveAccessibleName("Summary");
  await expect(download).toBeAttached();
  await expect(download).toBeHidden();
  await expect(page.getByRole("button", { name: "Download schedule" })).toHaveCount(0);
  const inactivePanel = download.locator("xpath=ancestor::*[@role='tabpanel']");
  await expect(inactivePanel).toHaveAttribute("inert", "");
  await download.evaluate((element) => element.focus());
  await expect(download).not.toBeFocused();

  await page.evaluate(async () => { await document.fonts.ready; });
  const summaryBounds = await activePanel.boundingBox();
  const listBounds = await page.getByRole("tablist").boundingBox();
  expect(summaryBounds!.height).toBeGreaterThan(
    await activePanel.locator(":scope > div").evaluate((element) => element.getBoundingClientRect().height),
  );

  await summary.focus();
  await page.keyboard.press("ArrowRight");
  await expect(schedule).toBeFocused();
  await expect(activePanel).toHaveAccessibleName("Schedule");
  expect(await activePanel.boundingBox()).toEqual(summaryBounds);
  expect(await page.getByRole("tablist").boundingBox()).toEqual(listBounds);
  await page.keyboard.press("Tab");
  await expect(activePanel).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(download).toBeFocused();
});

test("flush Item content and separators align with the heading", async ({ page }) => {
  await page.goto("/iframe.html?id=components-item--flush&viewMode=story");
  const heading = page.getByRole("heading", { name: "Project files" });
  const row = page.getByRole("link", { name: "Project brief" });
  const title = row.getByText("Project brief");
  const separator = page.locator('[data-slot="item-separator"]');
  const column = (await heading.boundingBox())!;
  expect((await title.boundingBox())!.x).toBeCloseTo(column.x, 0);
  const divider = (await separator.boundingBox())!;
  expect(divider.x).toBeCloseTo(column.x, 0);
  expect(divider.width).toBeCloseTo(column.width, 0);
  expect((await row.boundingBox())!.height).toBeGreaterThanOrEqual(48);

  const background = await row.evaluate((element) => getComputedStyle(element).backgroundColor);
  await row.hover();
  await expect(row).not.toHaveCSS("background-color", background);
  await page.keyboard.press("Tab");
  await expect(row).toBeFocused();
});

test("a fixed bottom Drawer fills its body and scrolls long content without resizing", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 600 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/iframe.html?id=components-drawer--fixed-height&viewMode=story");
  const trigger = page.getByRole("button", { name: "Preview reading list" });
  await trigger.click();
  const drawer = page.getByRole("dialog", { name: "Reading list" });
  const body = drawer.getByRole("region", { name: "Saved articles" });
  const more = drawer.getByRole("button", { name: "Show all articles" });
  const close = drawer.getByRole("button", { name: "Close" });
  await expect(drawer).toHaveCSS("height", "540px");
  const drawerBounds = await drawer.boundingBox();
  const footerBounds = await close.boundingBox();
  const bodyHeight = await body.evaluate((element) => element.clientHeight);
  expect(bodyHeight).toBeGreaterThan(200);

  await more.click();
  await expect(body.getByText("Field notes, issue 40", { exact: true })).toBeAttached();
  expect(await drawer.boundingBox()).toEqual(drawerBounds);
  expect(await close.boundingBox()).toEqual(footerBounds);
  const scroll = await body.evaluate((element) => {
    element.scrollTop = element.scrollHeight;
    return { height: element.clientHeight, top: element.scrollTop };
  });
  expect(scroll.height).toBe(bodyHeight);
  expect(scroll.top).toBeGreaterThan(0);

  await drawer.getByRole("button", { name: "Show short preview" }).click();
  await expect(body.getByText("Field notes, latest issue")).toBeInViewport();
  expect(await drawer.boundingBox()).toEqual(drawerBounds);
  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("collapsible keyboard toggling keeps closed fields out of the tab order", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/iframe.html?id=components-collapsible--default&viewMode=story&globals=theme:comal;scheme:dark");
  const trigger = page.getByRole("button", { name: "Delivery instructions" });
  const next = page.getByRole("button", { name: "Continue" });
  const note = page.getByRole("textbox", { name: "Where should we leave your order?" });
  await expect(trigger).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(trigger).toBeFocused();
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await page.keyboard.press("Tab");
  await expect(next).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Enter");
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await expect(note).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(note).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Space");
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await expect(note).toBeHidden();
  await expect(trigger).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(next).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
});

test("radio selection follows keyboard focus, skips disabled options, and displays its indicator", async ({ page }) => {
  await page.goto("/iframe.html?id=components-radio-group--default&viewMode=story&globals=theme:base;scheme:light");
  await expectPreviewTheme(page, "base", "light");
  const standard = page.getByRole("radio", { name: "Standard delivery" });
  const express = page.getByRole("radio", { name: "Express delivery" });
  await expect(page.getByRole("radiogroup", { name: "Delivery method" })).toBeVisible();
  const selectedFill = await readPrimaryColor(page);
  await expect(standard).toHaveCSS("background-color", selectedFill);
  await expect(express).not.toHaveCSS("background-color", selectedFill);
  const unfocusedShadow = await standard.evaluate((element) => getComputedStyle(element).boxShadow);
  await page.keyboard.press("Tab");
  await expect(standard).toBeFocused();
  await expect(standard).toBeChecked();
  await expect(standard.locator("svg")).toBeVisible();
  await expect(standard).toHaveCSS("border-radius", "9999px");
  await expect(standard).toHaveCSS("width", "16px");
  await expect(standard).not.toHaveCSS("box-shadow", unfocusedShadow);
  // Radix defers focus movement and selects on focus while the arrow is held.
  await page.keyboard.down("ArrowDown");
  try {
    await expect(express).toBeFocused();
    await expect(express).toBeChecked();
  } finally {
    await page.keyboard.up("ArrowDown");
  }
  await expect(express.locator("svg")).toBeVisible();
  await expect(express).toHaveCSS("background-color", selectedFill);
  await expect(standard).not.toHaveCSS("background-color", selectedFill);
  await expect(standard.locator("svg")).toHaveCount(0);
  await page.keyboard.down("ArrowDown");
  try {
    await expect(standard).toBeFocused();
    await expect(standard).toBeChecked();
  } finally {
    await page.keyboard.up("ArrowDown");
  }
  await expect(page.getByRole("radio", { name: "Pickup (unavailable)" })).toBeDisabled();
});

test("getting started composition fits a phone without horizontal panning", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/iframe.html?id=introduction-overview--getting-started&viewMode=docs");
  const composition = page.locator(".docs-story .catalog-stack").first();
  await expect(composition).toBeVisible();
  expect(await composition.evaluate((element) =>
    element.scrollWidth - element.clientWidth
  )).toBeLessThanOrEqual(1);
  const cards = composition.locator(".catalog-grid > *");
  expect(await cards.count()).toBeGreaterThan(0);
  for (const card of await cards.all()) {
    const bounds = await card.boundingBox();
    expect(bounds).not.toBeNull();
    expect(bounds!.x).toBeGreaterThanOrEqual(0);
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(390);
    expect(await card.evaluate((element) =>
      element.scrollWidth - element.clientWidth
    )).toBeLessThanOrEqual(1);
  }
  expect(await page.evaluate(() =>
    document.documentElement.scrollWidth - document.documentElement.clientWidth
  )).toBeLessThanOrEqual(1);
});

test("Date Strip fits seven days in a 320 px viewport without horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto("/iframe.html?id=components-date-strip--default&viewMode=story");
  const row = page.getByRole("radiogroup", { name: "Days of the week" });
  await expect(row.getByRole("radio")).toHaveCount(7);
  await page.keyboard.press("Tab");
  const selected = row.getByRole("radio", { checked: true });
  await expect(selected).toBeFocused();
  await expect(selected).toHaveCSS("--tw-ring-offset-width", "1px");
  expect(await row.evaluate((element) =>
    element.scrollWidth - element.clientWidth
  )).toBeLessThanOrEqual(0);
});

// Counts clicks that reach the page, which excludes the duplicate the rail suppresses after a tap.
async function countRailActivations(page: Page) {
  await page.evaluate(() => {
    document.addEventListener("click", (event) => {
      const mark = (event.target as Element).closest("nav li")?.textContent;
      if (mark) document.body.dataset.activations = (document.body.dataset.activations ?? "") + mark;
    });
  });
}

for (const sideways of [0, 40]) {
  test(`Index Rail skips disabled B while scrubbing to C with ${sideways} px of sideways drift`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/iframe.html?id=components-index-rail--default&viewMode=story");
    const rail = page.getByRole("navigation", { name: "Jump to letter" });
    const list = page.getByRole("region", { name: "Grouped entries" });
    const first = rail.getByRole("link", { name: "A", exact: true });
    const disabled = rail.getByText("B", { exact: true });
    const later = rail.getByRole("link", { name: "C", exact: true });
    const header = list.locator('[data-slot="item-group-header"]').filter({
      has: page.getByRole("heading", { name: "C", exact: true }),
    });
    await expect(first).toBeVisible();
    await countRailActivations(page);
    const railBounds = (await rail.boundingBox())!;
    const firstBounds = (await first.boundingBox())!;
    const disabledBounds = (await disabled.boundingBox())!;
    const laterBounds = (await later.boundingBox())!;
    const x = railBounds.x + railBounds.width / 2;

    await page.mouse.move(x, firstBounds.y + firstBounds.height / 2);
    await page.mouse.down();
    await expect(page.locator("body")).toHaveAttribute("data-activations", "A");
    await page.mouse.move(x - sideways, disabledBounds.y + disabledBounds.height / 2, { steps: 4 });
    expect(await list.evaluate((element) => element.scrollTop)).toBe(0);
    await page.mouse.move(x - sideways, laterBounds.y + laterBounds.height / 2, { steps: 4 });
    await page.mouse.up();
    await expect(later).toHaveAttribute("aria-current", "location");
    await expect(page.locator("body")).toHaveAttribute("data-activations", "AC");
    await expect.poll(async () => {
      const headerBounds = (await header.boundingBox())!;
      const listBounds = (await list.boundingBox())!;
      return Math.abs(headerBounds.y - listBounds.y);
    }).toBeLessThan(2);
  });
}

test("a sticky group header covers scrolled rows and leaves the focused row visible", async ({ page }) => {
  await page.goto("/iframe.html?id=components-index-rail--default&viewMode=story");
  const list = page.getByRole("region", { name: "Grouped entries" });
  const header = list.locator('[data-slot="item-group-header"]').first();
  await expect(header).toBeVisible();
  await list.evaluate((element) => { element.scrollTop = 80; });
  const listTop = (await list.boundingBox())!.y;
  await expect.poll(async () => Math.abs((await header.boundingBox())!.y - listTop)).toBeLessThan(1);
  expect(await header.evaluate((element) => {
    const { left, top, width, height } = element.getBoundingClientRect();
    const hit = document.elementFromPoint(left + width / 2, top + height / 2);
    return element.contains(hit);
  })).toBe(true);
  // A sticky header keeps the band's fill.
  const mutedColor = await page.evaluate(() => {
    const probe = document.createElement("span");
    probe.style.backgroundColor = "hsl(var(--muted))";
    document.body.append(probe);
    const color = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return color;
  });
  await expect(header).toHaveCSS("background-color", mutedColor);

  await list.getByRole("link", { name: "Apples" }).focus();
  await page.keyboard.press("Shift+Tab");
  const row = list.getByRole("link", { name: "Almonds" });
  await expect(row).toBeFocused();
  await expect.poll(async () => {
    const headerBounds = (await header.boundingBox())!;
    return (await row.boundingBox())!.y - headerBounds.y - headerBounds.height;
  }).toBeGreaterThanOrEqual(-0.5);
});

test.describe("Index Rail on a touch screen", () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });

  test("fits 26 marks in less than two thirds of the viewport and activates a tap once", async ({ page }) => {
    await page.goto("/iframe.html?id=components-index-rail--default&viewMode=story");
    const rail = page.getByRole("navigation", { name: "Jump to letter" });
    await expect(rail.locator("li")).toHaveCount(26);
    expect((await rail.boundingBox())!.height).toBeLessThan(844 * 2 / 3);

    const url = page.url();
    const historyLength = await page.evaluate(() => history.length);
    const link = rail.getByRole("link", { name: "C", exact: true });
    await countRailActivations(page);
    await link.tap();
    await expect(page.locator("body")).toHaveAttribute("data-activations", "C");
    await expect(link).toHaveAttribute("aria-current", "location");
    expect(page.url()).toBe(url);
    expect(await page.evaluate(() => history.length)).toBe(historyLength);
  });
});

test("Index Rail follows the list and keeps a jump to a short final section", async ({ page }) => {
  await page.goto("/iframe.html?id=components-index-rail--default&viewMode=story");
  const rail = page.getByRole("navigation", { name: "Jump to letter" });
  const list = page.getByRole("region", { name: "Grouped entries" });
  const current = rail.locator('[aria-current="location"]');
  await expect(current).toHaveText("A");

  await list.hover();
  await page.mouse.wheel(0, 400);
  await expect(current).toHaveText("C");

  // Y cannot reach the top of the list, but stays marked until the reader scrolls.
  await rail.getByRole("link", { name: "Y", exact: true }).click();
  await expect.poll(() => list.evaluate((element) =>
    Math.round(element.scrollHeight - element.clientHeight - element.scrollTop)
  )).toBeLessThanOrEqual(1);
  await expect(current).toHaveText("Y");
  await list.hover();
  await page.mouse.wheel(0, -10000);
  await expect(current).toHaveText("A");
  await page.mouse.wheel(0, 100000);
  await expect(current).toHaveText("Z");
});

test("Index Rail keyboard activation continues from the section", async ({ page }) => {
  await page.goto("/iframe.html?id=components-index-rail--default&viewMode=story");
  const link = page.getByRole("navigation", { name: "Jump to letter" }).getByRole("link", { name: "D", exact: true });
  await link.focus();
  await page.keyboard.press("Enter");
  await expect(link).toHaveAttribute("aria-current", "location");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Dates" })).toBeFocused();
});

test("Index Rail leaves the active mark to a consumer that sets it", async ({ page }) => {
  await page.goto("/iframe.html?id=components-index-rail--controlled&viewMode=story");
  const rail = page.getByRole("navigation", { name: "Jump to letter" });
  const list = page.getByRole("region", { name: "Grouped entries" });
  const current = rail.locator('[aria-current="location"]');
  await list.hover();
  await page.mouse.wheel(0, 400);
  await expect.poll(() => list.evaluate((element) => element.scrollTop)).toBeGreaterThan(300);
  await expect(current).toHaveText("A");
  await rail.getByRole("link", { name: "D", exact: true }).click();
  await expect(current).toHaveText("D");
});

test("an Item title wraps on a phone without pushing trailing badges outside the viewport", async ({ page }) => {
  const width = 320;
  await page.setViewportSize({ width, height: 844 });
  await page.goto("/iframe.html?id=components-item--long-title&viewMode=story");
  const item = page.locator('[data-slot="item"]');
  const title = item.getByText("Notes from the cross-team planning session for the next project milestone");
  await expect(title).toBeVisible();
  const lineCount = await title.evaluate((element) => {
    const range = document.createRange();
    range.selectNodeContents(element);
    return new Set(Array.from(range.getClientRects(), (rect) => rect.top)).size;
  });
  expect(lineCount).toBeGreaterThan(1);

  for (const name of ["Draft", "Shared"]) {
    const badge = item.getByText(name, { exact: true });
    await expect(badge).toBeVisible();
    const bounds = await badge.boundingBox();
    expect(bounds).not.toBeNull();
    expect(bounds!.x).toBeGreaterThanOrEqual(0);
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(width);
  }
  expect(await page.evaluate(() =>
    document.documentElement.scrollWidth - document.documentElement.clientWidth
  )).toBeLessThanOrEqual(1);
});

test("component props stay within the phone viewport and scroll with the keyboard", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/iframe.html?id=components-button--docs&viewMode=docs");
  const props = page.getByRole("region", { name: "Component props" });
  await expect(props.getByRole("table")).toBeVisible();
  expect(await page.evaluate(() =>
    document.documentElement.scrollWidth - document.documentElement.clientWidth
  )).toBeLessThanOrEqual(1);
  expect(await props.evaluate((element) =>
    element.scrollWidth > element.clientWidth
  )).toBe(true);
  await props.focus();
  await expect(props).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect.poll(() => props.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0);
});

// Sweep public component states for runtime errors and accessibility regressions.
for (const story of stories.filter((story) =>
  story.type === "story" && story.id.startsWith("components-")
)) {
  test(`accessible component example: ${story.id}`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(`/iframe.html?id=${story.id}&viewMode=story`);
    await expect(page.locator(".catalog-canvas")).toBeVisible();
    expect(errors).toEqual([]);
    const results = await new AxeBuilder({ page })
      .include(".catalog-canvas")
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(results.violations).toEqual([]);
  });
}

for (const theme of ["base", "comal", "cobalto", "matrix", "la-viuda", "ledger"]) {
  for (const scheme of ["light", "dark"]) {
    test(`applies ${theme} ${scheme} tokens to controls and portals`, async ({
      page,
    }) => {
      await page.goto(
        `/iframe.html?id=components-dialog--default&viewMode=story&globals=theme:${theme};scheme:${scheme}`
      );
      await page.getByRole("button", { name: "Edit profile" }).click();
      const dialog = page.getByRole("dialog", { name: "Edit profile" });
      await expect(dialog).toBeVisible();
      await expect(dialog).toHaveCSS(
        "border-radius",
        theme === "cobalto" || theme === "matrix" ? "0px" : theme === "comal" ? "24px" : "12px"
      );
      const input = dialog.getByRole("textbox", { name: "Name" });
      await expect(input).toBeFocused();
      const button = dialog.getByRole("button", { name: "Done" });
      await expect(button).toHaveCSS(
        "background-color",
        theme === "ledger"
          ? scheme === "dark" ? "rgb(168, 195, 242)" : "rgb(24, 43, 80)"
          : theme === "la-viuda"
          ? scheme === "dark" ? "rgb(243, 173, 155)" : "rgb(169, 47, 25)"
          : theme === "matrix"
          ? scheme === "dark" ? "rgb(77, 255, 121)" : "rgb(9, 113, 44)"
          : theme === "cobalto"
          ? scheme === "dark" ? "rgb(143, 179, 255)" : "rgb(7, 61, 181)"
          : theme === "comal"
          ? scheme === "dark"
            ? "rgb(219, 149, 128)"
            : "rgb(155, 60, 34)"
          : scheme === "dark"
          ? "rgb(131, 176, 248)"
          : "rgb(23, 84, 207)"
      );
      const results = await new AxeBuilder({ page })
        .include('[role="dialog"]')
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze();
      expect(results.violations).toEqual([]);
      await page.keyboard.press("Escape");
      await expect(dialog).not.toBeVisible();
      await expect(
        page.getByRole("button", { name: "Edit profile" })
      ).toBeFocused();
    });
  }
}

test("dialog fits a mobile viewport", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto("/iframe.html?id=components-dialog--default&viewMode=story");
  await page.getByRole("button", { name: "Edit profile" }).click();
  const bounds = await page.getByRole("dialog").boundingBox();
  expect(bounds).not.toBeNull();
  expect(bounds!.x).toBeGreaterThanOrEqual(0);
  expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(375);
  expect(bounds!.y).toBeGreaterThanOrEqual(0);
  expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(667);
  await page.getByRole("dialog").evaluate((element) => {
    element.style.setProperty("--dialog-width", "280px");
  });
  await expect(page.getByRole("dialog")).toHaveCSS("max-width", "280px");
});

test("the native dialog names the modal and keeps keyboard focus inside it", async ({ page }) => {
  await page.goto("/iframe.html?id=components-dialog--native-backdrop&viewMode=story");
  const trigger = page.getByRole("button", { name: "Edit profile" });
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Edit profile" });
  await expect(page.locator("dialog:modal")).toHaveAccessibleName("Edit profile");
  await expect(dialog).toHaveAccessibleDescription("Update your public display name.");
  const input = dialog.getByRole("textbox", { name: "Name" });
  await expect(input).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(dialog.getByRole("button", { name: "Close" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await dialog.getByRole("button", { name: "Done" }).click();
  await expect(dialog).toBeHidden();
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await expect(trigger).toBeFocused();
});

test("drawer scrolls on a short viewport and themes its native backdrop with published CSS", async ({ page }) => {
  await page.setViewportSize({ width: 280, height: 250 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await mountScopedPortals(page);
  const trigger = page.getByRole("button", { name: "Pickup details" });
  await trigger.click();
  const drawer = page.getByRole("dialog", { name: "Pickup details" });
  const panel = drawer.locator("[data-drawer-content]");
  await expect(drawer).toBeVisible();
  expect(await drawer.evaluate((element) =>
    getComputedStyle(element, "::backdrop").backgroundColor
  )).toBe("rgba(36, 32, 30, 0.7)");
  await expect(panel).toHaveCSS("background-color", "rgb(29, 27, 25)");
  await expect(panel).toHaveCSS("border-top-left-radius", "24px");
  await expect(panel).toHaveCSS("animation-name", "none");
  const bounds = await panel.boundingBox();
  expect(bounds).toMatchObject({ x: 0, width: 280 });
  expect(bounds!.y).toBeGreaterThan(0);
  expect(bounds!.y + bounds!.height).toBe(250);
  const scrollRegion = drawer.getByRole("region", { name: "Pickup instructions" });
  const { clientHeight, scrollHeight } = await scrollRegion.evaluate((element) => ({
    clientHeight: element.clientHeight, scrollHeight: element.scrollHeight,
  }));
  expect(clientHeight).toBeGreaterThan(0);
  expect(scrollHeight).toBeGreaterThan(clientHeight);
  await expect(scrollRegion).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect.poll(() => scrollRegion.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
  const results = await new AxeBuilder({ page })
    .include('dialog[data-slot="native-dialog"]')
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(results.violations).toEqual([]);
  await drawer.getByRole("button", { name: "Done" }).click();
  await expect(drawer).toBeHidden();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await drawer.click({ position: { x: 4, y: 4 } });
  await expect(drawer).toBeHidden();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("the right drawer opens at the viewport edge and closes from its header button", async ({ page }) => {
  await page.goto("/iframe.html?id=components-drawer--right&viewMode=story");
  const trigger = page.getByRole("button", { name: "Delivery window" });
  await trigger.click();
  const drawer = page.getByRole("dialog", { name: "Delivery window" });
  await expect.poll(async () => {
    const bounds = await drawer.boundingBox();
    return bounds && Math.round(bounds.x + bounds.width);
  }).toBe(1100);
  await expect(drawer).toHaveCSS("height", "800px");
  await drawer.getByRole("button", { name: "Close delivery window" }).click();
  await expect(drawer).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("square icon buttons match their text siblings in a Tailwind consumer", async ({ page }) => {
  const { Button }: typeof import("../src/index") = await import(
    new URL("../dist/index.js", import.meta.url).href
  );
  const pairs = [
    { size: "sm", iconSize: "icon-sm", height: "28px" },
    { size: undefined, iconSize: "icon", height: "32px" },
    { size: "lg", iconSize: "icon-lg", height: "48px" },
  ] as const;

  await page.setContent(renderToStaticMarkup(createElement("main", null,
    ...pairs.map(({ size, iconSize }) => createElement("div", { key: iconSize },
      createElement(Button, { size }, `Save ${size ?? "default"}`),
      createElement(Button, { size: iconSize, "aria-label": `Add ${iconSize}` },
        createElement("svg", { "aria-hidden": true })),
    )),
  )));
  await page.addStyleTag({ content: await buildConsumerCss() });

  for (const { size, iconSize, height } of pairs) {
    const text = page.getByRole("button", { name: `Save ${size ?? "default"}` });
    const icon = page.getByRole("button", { name: `Add ${iconSize}`, exact: true });
    await expect(text).toHaveCSS("height", height);
    await expect(icon).toHaveCSS("height", height);
    await expect(icon).toHaveCSS("width", height);
  }
});

test.describe("touch-only input", () => {
  test.use({ hasTouch: true, isMobile: true });

  test("compact button targets extend without covering controls at the standard gap", async ({ page }) => {
    const { Button, Input }: typeof import("../src/index") = await import(
      new URL("../dist/index.js", import.meta.url).href
    );
    const markup = renderToStaticMarkup(createElement("main", { style: { padding: 24 } },
      createElement("div", { className: "gap-xs", style: { display: "flex", marginBottom: 24 } },
        createElement(Button, { id: "row-small", size: "sm" }, "Save"),
        createElement(Button, { id: "row-icon", size: "icon", variant: "ghost" }, "+"),
        createElement(Button, { id: "row-link", asChild: true, variant: "link" },
          createElement("a", { href: "#target" }, "Details")),
      ),
      createElement("div", { className: "gap-xs", style: { display: "flex", flexWrap: "wrap", width: 32, marginBottom: 24 } },
        createElement(Button, { id: "wrapped-first", size: "icon-sm" }, "+"),
        createElement(Button, { id: "wrapped-middle", size: "icon" }, "+"),
        createElement(Button, { id: "wrapped-last", size: "icon", className: "size-7" }, "+"),
      ),
      createElement(Button, { id: "tall", className: "h-auto", style: { minHeight: 48 } }, "Continue"),
      ...[false, true].map((reverse) => {
        const suffix = reverse ? "last" : "first";
        const icon = createElement(Button, { id: `inset-${suffix}`, size: "icon", className: "absolute end-0 top-0" }, "+");
        const input = createElement(Input, { id: `input-${suffix}`, "aria-label": "Search" });
        return createElement("div", { style: { position: "relative", width: 180, marginTop: 24 } },
          ...(reverse ? [input, icon] : [icon, input]));
      }),
    ));
    await page.setContent(`<!doctype html><meta name="viewport" content="width=device-width">${markup}`);
    await page.addStyleTag({ content: await buildConsumerCss({ candidates: ["gap-xs", "h-auto", "size-7", "absolute", "end-0", "top-0"] }) });
    expect(await page.evaluate(() => matchMedia("(pointer: coarse)").matches)).toBe(true);

    const hit = (id: string, x: number, y: number) => page.locator(`#${id}`).evaluate((control, [x, y]) => {
      const bounds = control.getBoundingClientRect();
      return document.elementFromPoint(bounds.left + bounds.width / 2 + x, bounds.top + bounds.height / 2 + y)
        ?.closest("[id]")?.id ?? null;
    }, [x, y]);

    // Points 21 px from the center reach the halo. Points 23 px away miss it.
    await expect(page.locator("#row-icon")).toHaveCSS("width", "32px");
    await expect(page.locator("#row-small")).toHaveCSS("height", "28px");
    for (const direction of [-1, 1]) {
      expect(await hit("row-icon", 0, direction * 21)).toBe("row-icon");
      expect(await hit("row-icon", 0, direction * 23)).toBeNull();
      expect(await hit("row-small", 0, direction * 21)).toBe("row-small");
      expect(await hit("row-link", 0, direction * 21)).toBe("row-link");
      expect(await hit("wrapped-middle", direction * 21, 0)).toBe("wrapped-middle");
      expect(await hit("wrapped-middle", direction * 23, 0)).toBeNull();
      expect(await hit("tall", 0, direction * 25)).toBeNull();
    }

    // Test the visible edges nearest both preceding and following neighbors.
    const small = (await page.locator("#row-small").boundingBox())!;
    const link = (await page.locator("#row-link").boundingBox())!;
    expect(await hit("row-small", small.width / 2 - 1, 0)).toBe("row-small");
    expect(await hit("row-icon", -15, 0)).toBe("row-icon");
    expect(await hit("row-icon", 15, 0)).toBe("row-icon");
    expect(await hit("row-link", 1 - link.width / 2, 0)).toBe("row-link");
    expect(await hit("wrapped-first", 0, 13)).toBe("wrapped-first");
    expect(await hit("wrapped-middle", 0, -15)).toBe("wrapped-middle");
    expect(await hit("wrapped-middle", 0, 15)).toBe("wrapped-middle");
    expect(await hit("wrapped-last", 0, -13)).toBe("wrapped-last");
    for (const suffix of ["first", "last"]) {
      await expect(page.locator(`#inset-${suffix}`)).toHaveCSS("position", "absolute");
      expect(await hit(`inset-${suffix}`, 0, 21)).toBe(`inset-${suffix}`);
      expect(await hit(`inset-${suffix}`, -24, 0)).toBe(`input-${suffix}`);
    }
  });

  test("toast actions gain touch area without covering the dismiss button", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 667 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    const compositions = ["Title and action", "Wrapped title and description"];

    for (const composition of compositions) {
      await page.goto("/iframe.html?id=components-toast--compositions&viewMode=story&globals=theme:base;scheme:light");
      await page.getByRole("button", { name: composition, exact: true }).tap();
      const action = page.getByRole("button", { name: "Undo" });
      const close = page.getByRole("button", { name: "Dismiss notification" });
      await close.focus();
      await expect(close).toHaveCSS("opacity", "1");
      expect(await page.evaluate(() => matchMedia("(pointer: coarse)").matches)).toBe(true);
      await page.evaluate(async () => { await document.fonts.ready; });

      for (const wrapTitle of [false, true]) {
        const result = await action.evaluate((button, wrapTitle) => {
          const toast = button.closest("li");
          const title = toast?.querySelector("[data-toast-title]");
          const close = toast?.querySelector("[toast-close]");
          if (!title || !close) throw new Error("Expected a toast title and dismiss button.");
          if (wrapTitle) title.textContent = "Your recent changes are saved and ready to share";

          const titleText = document.createRange();
          titleText.selectNodeContents(title);
          const titleLines = titleText.getClientRects().length;
          const hits = (element: Element, x: number, y: number) =>
            element.contains(document.elementFromPoint(x, y));

          // Sample the dismiss face before and after adding the halo, excluding its rounded corners.
          const hasHalo = button.classList.contains("comal-touch-target");
          button.classList.remove("comal-touch-target");
          const dismiss = close.getBoundingClientRect();
          const dismissPoints: [number, number][] = [];
          for (let y = dismiss.top + 0.5; y < dismiss.bottom; y += 1) {
            for (let x = dismiss.left + 0.5; x < dismiss.right; x += 1) {
              if (hits(close, x, y)) dismissPoints.push([x, y]);
            }
          }
          button.classList.toggle("comal-touch-target", hasHalo);

          const bounds = button.getBoundingClientRect();
          const x = bounds.left + bounds.width / 2;
          return {
            titleLines,
            height: bounds.height,
            above: hits(button, x, bounds.top - 5),
            below: hits(button, x, bounds.bottom + 5),
            dismissSamples: dismissPoints.length,
            lostDismissPoints: dismissPoints.filter(([x, y]) => !hits(close, x, y)),
          };
        }, wrapTitle);
        expect(result.titleLines > 1).toBe(wrapTitle);
        expect(result.height).toBe(32);
        expect(result.above).toBe(true);
        expect(result.below).toBe(true);
        expect(result.dismissSamples).toBeGreaterThan(500);
        expect(result.lostDismissPoints).toEqual([]);
      }
    }
  });

  test("the bottom drawer closes by touch and restores focus to its trigger", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/iframe.html?id=components-drawer--default&viewMode=story");
    const trigger = page.getByRole("button", { name: "Delivery window" });
    await trigger.tap();
    const drawer = page.getByRole("dialog", { name: "Delivery window" });
    await drawer.getByRole("button", { name: "Close" }).tap();
    await expect(drawer).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test("the bottom drawer follows touch at the grip and dismisses on a completed swipe", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/iframe.html?id=components-drawer--native-backdrop&viewMode=story");
    const trigger = page.getByRole("button", { name: "Delivery window" });
    await trigger.tap();
    const drawer = page.getByRole("dialog", { name: "Delivery window" });
    const panel = drawer.locator("[data-drawer-content]");
    const handle = drawer.locator('[data-slot="drawer-handle"]');
    await expect(handle).toBeVisible();
    await expect.poll(() => panel.evaluate((element) => Math.round(element.getBoundingClientRect().bottom))).toBe(844);
    const bounds = (await handle.boundingBox())!;
    const x = bounds.x + bounds.width / 2;
    const y = bounds.y + bounds.height / 2;
    const touch = await page.context().newCDPSession(page);

    for (const { distance, finish } of [
      { distance: 16, finish: "touchEnd" },
      { distance: 120, finish: "touchCancel" },
      { distance: 120, finish: "touchEnd" },
    ] as const) {
      await touch.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
      await touch.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y: y + distance }] });
      await expect.poll(() => panel.evaluate((element) => Math.round(element.getBoundingClientRect().bottom))).toBe(844 + distance);
      await touch.send("Input.dispatchTouchEvent", { type: finish, touchPoints: [] });
      if (distance === 16 || finish === "touchCancel") {
        await expect.poll(() => panel.evaluate((element) => Math.round(element.getBoundingClientRect().bottom))).toBe(844);
      }
    }

    await expect(drawer).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test("a hovered ghost button keeps its default color while keyboard focus is visible", async ({ page }) => {
    await page.setContent(renderToStaticMarkup(createElement(Button, { variant: "ghost" }, "My meal")));
    await page.addStyleTag({ content: await buildConsumerCss() });
    const row = page.getByRole("button", { name: "My meal" });
    expect(await page.evaluate(() => matchMedia("(hover: none)").matches)).toBe(true);

    // Emulate Safari's synthesized hover while keeping the touch-only media query.
    const devtools = await page.context().newCDPSession(page);
    await devtools.send("DOM.enable");
    await devtools.send("CSS.enable");
    const { root } = await devtools.send("DOM.getDocument");
    const { nodeId } = await devtools.send("DOM.querySelector", { nodeId: root.nodeId, selector: "button" });
    await devtools.send("CSS.forcePseudoState", { nodeId, forcedPseudoClasses: ["hover"] });
    await page.addStyleTag({ content: "button:hover { --test-hover: active; }" });
    expect(await row.evaluate((element) => getComputedStyle(element).getPropertyValue("--test-hover").trim())).toBe("active");
    await expect(row).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    await page.keyboard.press("Tab");
    await expect(row).toBeFocused();
    await expect(row).not.toHaveCSS("box-shadow", "none");
  });
});

test("button moves down on press, excludes popup triggers, and respects reduced motion", async ({
  page,
}) => {
  await page.goto(
    "/iframe.html?id=components-button--press-feedback&viewMode=story"
  );
  const button = page.getByRole("button", { name: "Press and hold" });
  await button.hover();
  await page.mouse.down();
  await expect(button).toHaveCSS("translate", "0px 1px");
  await page.mouse.up();
  await expect(button).toHaveCSS("translate", "none");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.mouse.down();
  await expect(button).toHaveCSS("translate", "none");
  await page.mouse.up();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/iframe.html?id=components-dialog--default&viewMode=story");
  const trigger = page.getByRole("button", { name: "Edit profile" });
  await trigger.hover();
  await page.mouse.down();
  await expect(trigger).toHaveCSS("translate", "none");
  await page.mouse.up();
});

test("dialog content stays centered while opening and when open", async ({ page }) => {
  const css = await buildConsumerCss();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/iframe.html?id=components-dialog--default&viewMode=story");
  const trigger = page.getByRole("button", { name: "Edit profile" });
  await expect(trigger).toBeVisible();
  await page.evaluate(() => {
    for (const stylesheet of document.styleSheets) stylesheet.disabled = true;
  });
  await page.addStyleTag({ content: css });
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Edit profile" });
  const offsets = await dialog.evaluate(async (element) => {
    const animation = element.getAnimations()[0];
    if (!animation) throw new Error("Expected the opening animation");
    const centerOffset = () => {
      const { x, y, width, height } = element.getBoundingClientRect();
      return [Math.abs(x + width / 2 - innerWidth / 2), Math.abs(y + height / 2 - innerHeight / 2)];
    };
    animation.pause();
    animation.currentTime = 0;
    const first = centerOffset();
    animation.play();
    await animation.finished;
    return [first, centerOffset()];
  });
  for (const [x, y] of offsets) {
    expect(x).toBeLessThanOrEqual(2);
    expect(y).toBeLessThanOrEqual(2);
  }
});

test("packaged Input supports logical alignment and opt-in tabular numerals", async ({ page }) => {
  const { Input }: typeof import("../src/index") = await import(
    new URL("../dist/index.js", import.meta.url).href
  );
  await page.setContent("<!doctype html>" + renderToStaticMarkup(createElement("main", { dir: "rtl" },
    createElement(Input, { "aria-label": "Default", defaultValue: "12" }),
    createElement(Input, { "aria-label": "Start", defaultValue: "12", textAlign: "start" }),
    createElement(Input, { "aria-label": "Centered", defaultValue: "12", textAlign: "center", numeric: true }),
    createElement(Input, { "aria-label": "End", defaultValue: "12", textAlign: "end", numeric: false }),
  )));
  await page.addStyleTag({ content: await buildConsumerCss() });

  const defaultInput = page.getByRole("textbox", { name: "Default" });
  await expect(defaultInput).toHaveCSS("text-align", "start");
  await expect(defaultInput).toHaveCSS("font-variant-numeric", "normal");
  await expect(page.getByRole("textbox", { name: "Start" })).toHaveCSS("text-align", "start");
  const centeredInput = page.getByRole("textbox", { name: "Centered" });
  await expect(centeredInput).toHaveCSS("text-align", "center");
  await expect(centeredInput).toHaveCSS("font-variant-numeric", "tabular-nums");
  const endInput = page.getByRole("textbox", { name: "End" });
  await expect(endInput).toHaveCSS("text-align", "end");
  await expect(endInput).toHaveCSS("font-variant-numeric", "normal");
});

test("focus stays visible in forced colors", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active" });
  const { Button, Checkbox, Input }: typeof import("../src/index") = await import(
    new URL("../dist/index.js", import.meta.url).href
  );
  await page.setContent("<!doctype html>" + renderToStaticMarkup(createElement("main", null,
    createElement(Button, null, "Continue"),
    createElement(Input, { "aria-label": "Name" }),
    createElement(Checkbox, { "aria-label": "Include updates" }),
  )));
  await page.addStyleTag({ content: await buildConsumerCss() });
  for (const control of [
    page.getByRole("button", { name: "Continue" }),
    page.getByRole("textbox", { name: "Name" }),
    page.getByRole("checkbox", { name: "Include updates" }),
  ]) {
    await page.keyboard.press("Tab");
    await expect(control).toBeFocused();
    await expect(control).not.toHaveCSS("outline-style", "none");
  }
  await page.goto("/iframe.html?id=components-tabs--default&viewMode=story");
  const overview = page.getByRole("tab", { name: "Overview" });
  const activity = page.getByRole("tab", { name: "Activity" });
  await overview.focus();
  await expect(overview).toHaveCSS("text-decoration-line", "underline");
  await page.keyboard.press("ArrowRight");
  await expect(activity).toBeFocused();
  await expect(activity).not.toHaveCSS("outline-style", "none");
  await expect(activity).toHaveCSS("text-decoration-line", "underline");
  await expect(overview).toHaveCSS("text-decoration-line", "none");
});

test("the destructive toast keeps the action focus ring clear of its dismiss button at 320px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 667 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/iframe.html?id=components-toast--destructive&viewMode=story&globals=theme:cobalto;scheme:light");
  await expectPreviewTheme(page, "cobalto", "light");
  await page.getByRole("button", { name: "Save changes" }).click();
  const action = page.getByRole("button", { name: "Retry" });
  await action.focus();
  await expect(action).toBeFocused();
  await page.evaluate(async () => { await document.fonts.ready; });
  const { ring, fill, layout } = await action.evaluate((button) => {
    const toast = button.closest("li");
    const style = getComputedStyle(button);
    const ringColor = style.getPropertyValue("--tw-ring-color").trim();
    const title = toast?.querySelector("[data-toast-title]");
    const description = toast?.querySelector("[data-toast-description]");
    const close = toast?.querySelector("[toast-close]");
    if (!toast || !title || !description || !close || !ringColor || style.boxShadow === "none") {
      throw new Error("Expected a complete toast with a focused action and a visible ring.");
    }
    const probe = document.createElement("span");
    probe.style.color = ringColor;
    document.body.append(probe);
    const ring = getComputedStyle(probe).color;
    probe.remove();
    const ringExtent = parseFloat(style.getPropertyValue("--focus-width"))
      + parseFloat(style.getPropertyValue("--tw-ring-offset-width"));
    const actionBounds = button.getBoundingClientRect();
    const titleBounds = title.getBoundingClientRect();
    const descriptionBounds = description.getBoundingClientRect();
    return {
      ring,
      fill: getComputedStyle(toast).backgroundColor,
      layout: {
        titleAbove: titleBounds.bottom <= Math.min(descriptionBounds.top, actionBounds.top),
        actionBesideDescription: descriptionBounds.right < actionBounds.left
          && Math.max(descriptionBounds.top, actionBounds.top) < Math.min(descriptionBounds.bottom, actionBounds.bottom),
        ringClearsClose: actionBounds.top - ringExtent > close.getBoundingClientRect().bottom,
        ringFitsToast: actionBounds.right + ringExtent < toast.getBoundingClientRect().right,
      },
    };
  });
  expect(ring).not.toBe(fill);
  expect(layout).toEqual({
    titleAbove: true,
    actionBesideDescription: true,
    ringClearsClose: true,
    ringFitsToast: true,
  });
});

test("toast layout handles action-first markup and allows a consumer action row", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 667 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/iframe.html?id=components-toast--compositions&viewMode=story&globals=theme:base;scheme:light");
  await expectPreviewTheme(page, "base", "light");
  await page.getByRole("button", { name: "Title and action", exact: true }).click();
  const action = page.getByRole("button", { name: "Undo" });
  await expect(action).toBeVisible();
  await page.evaluate(async () => { await document.fonts.ready; });
  expect(await action.evaluate((button) => {
    const title = button.closest("li")?.querySelector("[data-toast-title]");
    if (!title) throw new Error("Expected a toast title.");
    const titleBounds = title.getBoundingClientRect();
    const actionBounds = button.getBoundingClientRect();
    return Boolean(button.compareDocumentPosition(title) & Node.DOCUMENT_POSITION_FOLLOWING)
      && titleBounds.right < actionBounds.left
      && Math.max(titleBounds.top, actionBounds.top) < Math.min(titleBounds.bottom, actionBounds.bottom);
  })).toBe(true);

  await page.getByRole("button", { name: "Dismiss notification" }).click();
  await expect(action).toBeHidden();
  await page.getByRole("button", { name: "Custom action placement" }).click();
  await expect(action).toHaveCSS("grid-row-start", "3");
});

test("toggle buttons keep geometry and stay still", async ({ page }) => {
  const { Button, buttonVariants }: typeof import("../src/index") = await import(
    new URL("../dist/index.js", import.meta.url).href
  );
  const examples = ["component", "helper"].map((kind) => ({
    id: `${kind}-toggle`,
    markup: [false, true].map((selected) => {
      const variant = selected ? "secondary" : "outline";
      return renderToStaticMarkup(kind === "component"
        ? createElement(Button, {
            id: `${kind}-toggle`, variant, "aria-pressed": selected,
          }, "Weekend")
        : createElement("button", {
            id: `${kind}-toggle`, type: "button", "aria-pressed": selected,
            className: buttonVariants({ variant }),
          }, "Weekend"));
    }),
  }));
  await page.setViewportSize({ width: 375, height: 667 });
  await page.setContent(`<!doctype html>${examples.map(({ id, markup }) =>
    `<div id="${id}-row" style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:16px">${markup[0]}<span>Following content</span></div>`
  ).join("")}`);
  await page.addStyleTag({ content: await buildConsumerCss() });
  await page.evaluate((examples) => {
    for (const { id, markup } of examples) {
      const button = document.getElementById(id)!;
      const classes = markup.map((html) => {
        const template = document.createElement("template");
        template.innerHTML = html;
        return template.content.firstElementChild!.getAttribute("class")!;
      });
      button.addEventListener("click", () => {
        const selected = button.getAttribute("aria-pressed") !== "true";
        button.setAttribute("aria-pressed", String(selected));
        button.setAttribute("class", classes[Number(selected)]);
      });
    }
  }, examples);
  for (const { id } of examples) {
    const toggle = page.locator(`#${id}`);
    const row = page.locator(`#${id}-row`);
    const geometry = () => row.evaluate((element) => Array.from(element.children, (child) => {
      const { x, y, width, height } = child.getBoundingClientRect();
      return { x, y, width, height };
    }));
    const before = await geometry();
    await expect(toggle).toHaveCSS("border-width", "1px");
    for (const pressed of [false, true]) {
      await expect(toggle).toHaveAttribute("aria-pressed", String(pressed));
      await expect(toggle).toHaveCSS("transition-duration", "0s");
      await toggle.hover();
      await page.mouse.down();
      await expect(toggle).toHaveCSS("transform", "none");
      expect(await geometry()).toEqual(before);
      await page.mouse.up();
      await expect(toggle).toHaveAttribute("aria-pressed", String(!pressed));
      expect(await geometry()).toEqual(before);
      expect(await toggle.evaluate((element) => element.getAnimations().length)).toBe(0);
    }
    await toggle.focus();
    await page.keyboard.press("Space");
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    expect(await geometry()).toEqual(before);
    await page.keyboard.press("Enter");
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
    expect(await geometry()).toEqual(before);
  }
});

test("named spacing overrides update component padding", async ({ page }) => {
  await page.goto("/iframe.html?id=components-button--default&viewMode=story");
  const button = page.getByRole("button", { name: "Continue" });
  await expect(button).toHaveCSS("padding-left", "16px");
  await page.evaluate(() =>
    document.documentElement.style.setProperty("--space-md", "28px")
  );
  await expect(button).toHaveCSS("padding-left", "28px");
});

test("named spacing utilities work", async ({ page }) => {
  const { Button } = await import(new URL("../dist/index.js", import.meta.url).href);
  const button = renderToStaticMarkup(
    createElement(Button, { className: "p-3xs" }, "Continue")
  );
  await page.setViewportSize({ width: 640, height: 800 });
  await page.setContent(`<!doctype html><div id="scope">
    <div id="layout" class="p-md -mt-xs gap-sm md:gap-lg">${button}</div>
    <div id="square" class="size-md"></div>
    <div id="sized" class="w-3xl h-xl max-w-lg"></div>
    <div id="offset-row"><div id="offset" style="position: relative" class="-top-xs -translate-y-xs"></div></div>
    <div id="siblings" class="space-y-sm"><div>First</div><div>Second</div></div>
    <table class="border-spacing-x-md"><tbody><tr><td>Cell</td></tr></tbody></table>
  </div>`);
  const css = await buildConsumerCss({
    candidates: [
      "p-md", "-mt-xs", "gap-sm", "md:gap-lg", "p-3xs",
      "size-md", "w-3xl", "h-xl", "max-w-lg", "-top-xs", "-translate-y-xs", "space-y-sm",
      "border-spacing-x-md",
    ],
  });
  await page.addStyleTag({ content: css });

  const layout = page.locator("#layout");
  await expect(layout).toHaveCSS("padding", "16px");
  await expect(layout).toHaveCSS("margin-top", "-8px");
  await expect(layout).toHaveCSS("gap", "12px");
  await expect(page.getByRole("button", { name: "Continue" })).toHaveCSS("padding", "2px");
  const square = page.locator("#square");
  await expect(square).toHaveCSS("width", "16px");
  await expect(square).toHaveCSS("height", "16px");
  await expect(page.locator("#sized")).toHaveCSS("width", "24px");
  await expect(page.locator("#sized")).toHaveCSS("height", "32px");
  await expect(page.locator("#offset")).toHaveCSS("top", "-8px");
  const offset = await page.locator("#offset").evaluate((element) =>
    element.getBoundingClientRect().top - element.parentElement!.getBoundingClientRect().top
  );
  expect(offset).toBe(-16);
  const siblingGap = await page.locator("#siblings").evaluate((element) =>
    element.lastElementChild!.getBoundingClientRect().top -
    element.firstElementChild!.getBoundingClientRect().bottom
  );
  expect(siblingGap).toBe(12);
  await expect(page.getByRole("table")).toHaveCSS("border-spacing", "16px 0px");

  await page.locator("#scope").evaluate((element) => {
    element.style.setProperty("--space-md", "20px");
    element.style.setProperty("--space-sm", "10px");
  });
  await expect(layout).toHaveCSS("padding", "20px");
  await expect(layout).toHaveCSS("gap", "10px");
  await expect(square).toHaveCSS("width", "20px");

  await page.setViewportSize({ width: 900, height: 800 });
  await expect(layout).toHaveCSS("gap", "24px");
});

test("the Greda entry adds no styles outside Greda's classes", async ({ page }) => {
  const markup = "<!doctype html><p>Plain</p><button>Native</button>";

  function nativeStyles() {
    return page.locator("p, button").evaluateAll((elements) => elements.map((element) => {
      const style = getComputedStyle(element);
      const properties = Array.from(style).filter((property) =>
        !property.startsWith("--") && property !== "color-scheme"
      );
      return Object.fromEntries(properties.map((property) => [property, style.getPropertyValue(property)]));
    }));
  }

  await page.setContent(markup);
  await page.addStyleTag({ content: await buildConsumerCss() });
  const { token, fontFamily } = await page.evaluate(() => {
    const token = getComputedStyle(document.documentElement).getPropertyValue("--font-sans").trim();
    const probe = document.createElement("span");
    probe.style.fontFamily = token;
    document.body.append(probe);
    const fontFamily = getComputedStyle(probe).fontFamily;
    probe.remove();
    return { token, fontFamily };
  });
  expect(token).not.toBe("");
  for (const element of [page.getByText("Plain", { exact: true }), page.getByRole("button", { name: "Native" })]) {
    await expect(element).toHaveCSS("color-scheme", "light");
    await expect(element).toHaveCSS("font-family", fontFamily);
  }
  const consumer = await nativeStyles();

  // Use the same font so that its metrics do not affect the style comparison.
  await page.setContent(markup);
  await page.addStyleTag({ content: await buildTailwindCss() });
  await page.locator("html").evaluate((element, font) => {
    element.style.setProperty("--font-sans", font);
  }, token);
  expect(consumer).toEqual(await nativeStyles());
});

test("component links stay free of underlines in an app that underlines links", async ({ page }) => {
  const { Button, Item, ItemTitle }: typeof import("../src/index") = await import(
    new URL("../dist/index.js", import.meta.url).href
  );
  const link = (name: string) => createElement("a", { href: "#target" }, name);
  await page.setContent(`<!doctype html>${renderToStaticMarkup(createElement("div", null,
    createElement(Button, { asChild: true }, link("Action")),
    createElement(Button, { asChild: true, variant: "link" }, link("Text action")),
    createElement(Item, { asChild: true }, createElement("a", { href: "#target" }, createElement(ItemTitle, null, "Row"))),
    link("Plain link"),
  ))}`);
  await page.addStyleTag({ content: `${await buildConsumerCss()} @layer base { a { text-decoration: underline; } }` });
  await expect(page.getByRole("link", { name: "Plain link" })).toHaveCSS("text-decoration-line", "underline");
  for (const name of ["Action", "Text action", "Row"]) {
    await expect(page.getByRole("link", { name, exact: true })).toHaveCSS("text-decoration-line", "none");
  }
  const textAction = page.getByRole("link", { name: "Text action" });
  await textAction.hover();
  await expect(textAction).toHaveCSS("text-decoration-line", "underline");
});

test("a horizontal radio group puts its options in one row", async ({ page }) => {
  await page.goto("/iframe.html?id=components-radio-group--horizontal&viewMode=story");
  const first = (await page.getByRole("radio", { name: "Comfortable" }).boundingBox())!;
  const second = (await page.getByRole("radio", { name: "Compact" }).boundingBox())!;
  expect(Math.abs(first.y - second.y)).toBeLessThan(1);
  expect(second.x).toBeGreaterThan(first.x + first.width);
});

test("an item separator stays visible on a dark card", async ({ page }) => {
  await page.goto("/iframe.html?id=components-date-strip--navigate&viewMode=story&globals=scheme:dark");
  const separator = page.locator('[data-slot="item-separator"]').first();
  await expect(separator).toBeVisible();
  // Compare painted pixels because the line is translucent.
  expect(await separator.evaluate((element) => {
    const context = document.createElement("canvas").getContext("2d")!;
    const paint = (...colors: string[]) => {
      for (const color of colors) {
        context.fillStyle = color;
        context.fillRect(0, 0, 1, 1);
      }
      return [...context.getImageData(0, 0, 1, 1).data].join();
    };
    let surface = element.parentElement!;
    while (getComputedStyle(surface).backgroundColor === "rgba(0, 0, 0, 0)") surface = surface.parentElement!;
    const background = getComputedStyle(surface).backgroundColor;
    return paint(background, getComputedStyle(element).backgroundColor) !== paint(background);
  })).toBe(true);
});

test("Tailwind 4 consumers get token utilities from one CSS import", async ({
  page,
}) => {
  const css = await buildConsumerCss({ candidates: [
    "bg-primary",
    "text-primary-foreground",
    "border",
    "border-primary",
    "grid",
    "p-4",
    "m-4",
    "gap-4",
    "p-0.5",
    "p-7",
    "rounded-md",
    "font-sans",
    "font-heading",
    "text-sm",
    "font-medium",
    "shadow",
    "ring-1",
    "ring-ring",
    "ring-offset-2",
    "z-overlay",
    "opacity-disabled",
    "hover:bg-accent",
    "focus:text-accent-foreground",
    "dark:bg-muted",
  ] });
  await page.setContent(`<!doctype html>
    <div id="scope">
      <section id="panel" class="bg-primary text-primary-foreground border border-primary grid p-4 m-4 gap-4 rounded-md font-sans text-sm font-medium shadow">
        <span class="font-heading">Token-based layout</span>
      </section>
      <button id="state" class="bg-primary dark:bg-muted hover:bg-accent focus:text-accent-foreground">State colors</button>
      <div id="fraction" class="p-0.5">Fractional spacing</div>
      <div id="dynamic" class="p-7">Numeric spacing</div>
      <div id="ring" class="ring-1 ring-ring ring-offset-2">Focus ring</div>
      <div id="layer" class="z-overlay opacity-disabled">Layer and opacity</div>
    </div>`);
  await page.addStyleTag({ content: css });
  const panel = page.locator("#panel");
  await expect(panel).toHaveCSS("background-color", "rgb(23, 84, 207)");
  await expect(panel).toHaveCSS("color", "rgb(255, 255, 255)");
  await expect(panel).toHaveCSS("border-color", "rgb(108, 121, 147)");
  await expect(panel).toHaveCSS("border-width", "1px");
  for (const property of ["padding", "margin", "gap"]) {
    await expect(panel).toHaveCSS(property, "16px");
  }
  await expect(panel).toHaveCSS("border-radius", "8px");
  await expect(panel).toHaveCSS("font-family", /system-ui/);
  await expect(panel.locator("span")).toHaveCSS("font-family", /system-ui/);
  await expect(panel).toHaveCSS("font-size", "13px");
  await expect(panel).toHaveCSS("font-weight", "500");
  await expect(panel).toHaveCSS(
    "box-shadow",
    /rgba\(15, 23, 41, 0\.12\) 0px 8px 24px 0px$/
  );
  await expect(page.locator("#fraction")).toHaveCSS("padding", "2px");
  await expect(page.locator("#dynamic")).toHaveCSS("padding", "28px");
  await expect(page.locator("#layer")).toHaveCSS("z-index", "50");
  await expect(page.locator("#layer")).toHaveCSS("opacity", "0.5");
  await page.evaluate(() => {
    document.documentElement.dataset.colorScheme = "dark";
  });
  await expect(panel).toHaveCSS("background-color", "rgb(131, 176, 248)");
  await expect(page.locator("#state")).toHaveCSS(
    "background-color",
    "rgb(37, 42, 55)"
  );
  await page.locator("#state").hover();
  await expect(page.locator("#state")).toHaveCSS(
    "background-color",
    "rgb(54, 65, 89)"
  );
  await page.locator("#state").focus();
  await expect(page.locator("#state")).toHaveCSS("color", "rgb(255, 255, 255)");
  await page.locator("#scope").evaluate((element) => {
    element.setAttribute("style", `
      --primary: 120 100% 25%;
      --spacing-unit: 6px;
      --radius: 12px;
      --border-width: 3px;
      --focus-width: 4px;
      --focus-offset: 3px;
    `);
  });
  await expect(panel).toHaveCSS("background-color", "rgb(0, 128, 0)");
  await expect(panel).toHaveCSS("border-width", "3px");
  await expect(panel).toHaveCSS("border-radius", "12px");
  for (const property of ["padding", "margin", "gap"]) {
    await expect(panel).toHaveCSS(property, "24px");
  }
  await expect(page.locator("#ring")).toHaveCSS("--tw-ring-offset-width", "3px");
  await expect(page.locator("#ring")).toHaveCSS("box-shadow", /0px 0px 0px 7px/);
  await expect(page.locator("#fraction")).toHaveCSS("padding", "3px");
  await expect(page.locator("#dynamic")).toHaveCSS("padding", "42px");
});

test("app variants and opacity utilities override Greda components", async ({
  page,
}) => {
  const api = await import(new URL("../dist/index.js", import.meta.url).href);
  const css = await buildConsumerCss({ candidates: ["md:bg-secondary", "bg-primary/50"] });
  await page.setContent(
    "<!doctype html>" +
      renderToStaticMarkup(
        createElement(api.Button, { className: "md:bg-secondary" }, "Responsive action")
      ) +
      renderToStaticMarkup(
        createElement(api.Button, { className: "bg-primary/50" }, "Transparent action")
      )
  );
  await page.addStyleTag({ content: css });
  const button = page.getByRole("button", { name: "Responsive action" });
  await page.setViewportSize({ width: 600, height: 800 });
  await expect(button).toHaveCSS("background-color", "rgb(23, 84, 207)");
  await page.setViewportSize({ width: 1100, height: 800 });
  await expect(button).toHaveCSS("background-color", "rgb(237, 239, 243)");
  await expect(button).toHaveCSS("padding-left", "16px");
  await expect(page.getByRole("button", { name: "Transparent action" })).toHaveCSS(
    "background-color",
    /0\.5\)$/
  );
});

test("component state styles survive app-generated resting utilities", async ({ page }) => {
  const api = await import(new URL("../dist/index.js", import.meta.url).href);
  const candidates = [
    "bg-transparent", "surface-primary", "surface-raised",
    "border-transparent", "border-primary", "border-action",
    "bg-primary", "bg-secondary", "bg-destructive",
    "surface-secondary", "border-destructive",
  ];
  const css = await buildConsumerCss({ candidates });
  const toggles = ["default", "outline"].map((variant) => createElement("div", { key: variant },
    createElement(api.Toggle, { variant, pressed: true }, `${variant} toggle pressed`),
    createElement(api.Toggle, { variant, pressed: false }, `${variant} toggle unpressed`),
    createElement(api.ToggleGroup, { type: "multiple", variant, defaultValue: ["pressed"], "aria-label": `${variant} group` },
      createElement(api.ToggleGroupItem, { value: "pressed" }, `${variant} group item pressed`),
      createElement(api.ToggleGroupItem, { value: "unpressed" }, `${variant} group item unpressed`)
    )
  ));
  const buttons = createElement("div", null,
    createElement(api.Button, { variant: "outline" }, "Outline action"),
    createElement(api.Button, { variant: "outline", className: "surface-secondary" }, "Custom outline action"),
    createElement(api.Button, null, "Primary action"),
    createElement(api.Button, { size: "sm" }, "Compact action"),
    createElement(api.Button, { variant: "secondary" }, "Secondary action"),
    createElement(api.Button, { variant: "destructive" }, "Destructive action")
  );
  const checkboxes = createElement("div", { style: { display: "flex", gap: 12 } },
    createElement(api.Checkbox, { "aria-label": "Checked", checked: true }),
    createElement(api.Checkbox, { "aria-label": "Indeterminate", checked: "indeterminate" }),
    createElement(api.Checkbox, { "aria-label": "Unchecked", checked: false }),
    createElement(api.Checkbox, { "aria-label": "Custom unchecked", className: "surface-secondary" })
  );
  const dates = createElement("div", { style: { width: 320 } },
    createElement(api.DateStrip, { "aria-label": "Choose a date", defaultValue: "2026-06-09", locale: "en-US" },
      createElement(api.DateStripItem, { date: "2026-06-09" }),
      createElement(api.DateStripItem, { date: "2026-06-10", today: true }),
      createElement(api.DateStripItem, { date: "2026-06-11" })
    ),
    createElement(api.DateStrip, { "aria-label": "Browse dates", mode: "navigate", locale: "en-US" },
      createElement(api.DateStripItem, { date: "2026-06-10", today: true }),
      createElement(api.DateStripItem, { date: "2026-06-11", className: "border-destructive" })
    )
  );
  const fields = createElement("div", null,
    createElement(api.Input, { "aria-label": "Enabled input" }),
    createElement(api.Input, { "aria-label": "Disabled input", disabled: true }),
    createElement(api.Input, { "aria-label": "Invalid input", "aria-invalid": true }),
    createElement(api.Textarea, { "aria-label": "Invalid textarea", "aria-invalid": true }),
    createElement(api.Select, null,
      createElement(api.SelectTrigger, { "aria-label": "Invalid select", "aria-invalid": true }, "Choose an option")
    ),
    createElement(api.Checkbox, { "aria-label": "Invalid checkbox", "aria-invalid": true }),
    createElement(api.RadioGroup, { "aria-label": "Radio choices" },
      createElement(api.RadioGroupItem, { "aria-label": "Invalid radio", "aria-invalid": true, value: "invalid" })
    )
  );
  await page.setContent("<!doctype html>" + renderToStaticMarkup(
    createElement("main", { style: { display: "grid", gap: 12, padding: 16 } },
      toggles, buttons, checkboxes, dates, fields
    )
  ));
  await page.addStyleTag({ content: css });
  const colors = await page.evaluate(() => {
    const probe = document.createElement("span");
    document.body.append(probe);
    const color = (value: string) => {
      probe.style.color = value;
      return getComputedStyle(probe).color;
    };
    const result = {
      primary: color("hsl(var(--primary))"),
      primaryHover: color("hsl(var(--primary-hover))"),
      primaryForeground: color("hsl(var(--primary-foreground))"),
      accent: color("hsl(var(--accent))"),
      accentForeground: color("hsl(var(--accent-foreground))"),
      surfacePrimary: color("hsl(var(--surface-primary))"),
      surfaceSecondary: color("hsl(var(--surface-secondary))"),
      surfaceRaised: color("hsl(var(--surface-raised))"),
      actionBorder: color("hsl(var(--border-action))"),
      destructive: color("hsl(var(--destructive))"),
      destructiveHover: color("color-mix(in oklab, hsl(var(--destructive)) 90%, transparent)"),
    };
    probe.remove();
    return result;
  });

  const button = (name: string) => page.getByRole("button", { name, exact: true });
  await expect(button("Primary action")).toHaveCSS("height", "32px");
  await expect(button("Compact action")).toHaveCSS("height", "28px");
  await button("Primary action").focus();
  await expect(button("Primary action")).toHaveCSS("--tw-ring-offset-width", "2px");
  await expect(page.getByRole("textbox", { name: "Enabled input" })).toHaveCSS("background-color", colors.surfaceRaised);
  await expect(page.getByRole("textbox", { name: "Disabled input" })).toHaveCSS("background-color", colors.surfaceRaised);
  for (const variant of ["default", "outline"]) {
    const rest = variant === "default" ? "rgba(0, 0, 0, 0)" : colors.surfacePrimary;
    for (const component of ["toggle", "group item"]) {
      const pressed = button(`${variant} ${component} pressed`);
      const unpressed = button(`${variant} ${component} unpressed`);
      await page.mouse.move(0, 0);
      await expect(pressed).toHaveCSS("background-color", colors.primary);
      await expect(pressed).toHaveCSS("color", colors.primaryForeground);
      await expect(unpressed).toHaveCSS("background-color", rest);
      await pressed.hover();
      await expect(pressed).toHaveCSS("background-color", colors.primary);
      await expect(pressed).toHaveCSS("color", colors.primaryForeground);
      await unpressed.hover();
      await expect(unpressed).toHaveCSS("background-color", colors.accent);
      await expect(unpressed).toHaveCSS("color", colors.accentForeground);
    }
  }

  const outline = button("Outline action");
  await expect(outline).toHaveCSS("background-color", colors.surfacePrimary);
  await outline.hover();
  await expect(outline).toHaveCSS("background-color", colors.accent);
  await expect(button("Custom outline action")).toHaveCSS("background-color", colors.surfaceSecondary);

  const checkbox = (name: string) => page.getByRole("checkbox", { name, exact: true });
  await expect(checkbox("Checked")).toHaveCSS("background-color", colors.primary);
  await expect(checkbox("Indeterminate")).toHaveCSS("background-color", colors.primary);
  await expect(checkbox("Unchecked")).toHaveCSS("background-color", colors.surfaceRaised);
  await expect(checkbox("Custom unchecked")).toHaveCSS("background-color", colors.surfaceSecondary);

  const selected = page.getByRole("radio", { name: "Tuesday, June 9", exact: true });
  await expect(selected).toHaveCSS("background-color", colors.primary);
  await expect(selected).toHaveCSS("color", colors.primaryForeground);
  await expect(page.getByRole("radio", { name: "Wednesday, June 10", exact: true })).toHaveCSS("border-top-color", colors.actionBorder);
  await expect(page.getByRole("radio", { name: "Thursday, June 11", exact: true })).toHaveCSS("border-top-color", "rgba(0, 0, 0, 0)");
  await expect(button("Wednesday, June 10")).toHaveCSS("border-top-color", colors.actionBorder);
  await expect(button("Thursday, June 11")).toHaveCSS("border-top-color", colors.destructive);

  for (const field of [
    page.getByRole("textbox", { name: "Invalid input" }),
    page.getByRole("textbox", { name: "Invalid textarea" }),
    page.getByRole("combobox", { name: "Invalid select" }),
    checkbox("Invalid checkbox"),
    page.getByRole("radio", { name: "Invalid radio" }),
  ]) {
    await expect(field).toHaveCSS("border-top-color", colors.destructive);
  }

  for (const [name, color] of [
    ["Primary action", colors.primaryHover],
    ["Secondary action", colors.accent],
    ["Destructive action", colors.destructiveHover],
  ]) {
    const action = button(name);
    await action.hover();
    await expect(action).toHaveCSS("background-color", color);
  }
  await button("Secondary action").hover();
  await expect(button("Secondary action")).toHaveCSS("border-top-color", colors.actionBorder);
});

test("status badges use scoped base colors", async ({ page }) => {
  const { Badge }: typeof import("../src/index") = await import(
    new URL("../dist/index.js", import.meta.url).href
  );
  const statuses = [
    { variant: "warning", label: "Payment due", channels: "48 100% 70%", background: "rgb(255, 224, 102)", foreground: "rgb(15, 23, 41)" },
    { variant: "info", label: "Update available", channels: "240 100% 20%", background: "rgb(0, 0, 102)", foreground: "rgb(255, 255, 255)" },
    { variant: "success", label: "Verified", channels: "120 100% 20%", background: "rgb(0, 102, 0)", foreground: "rgb(255, 255, 255)" },
  ] as const;
  const overrides = statuses.map(({ variant, channels }) => `--base-${variant}: ${channels}`).join("; ");
  const badges = statuses.map(({ variant, label }) => renderToStaticMarkup(
    createElement(Badge, { variant }, label)
  )).join("");
  await page.setContent(`<!doctype html><html data-color-scheme="dark"><body>
    <section data-theme="custom" data-color-scheme="light" style="${overrides}">${badges}</section>
  </body></html>`);
  const candidates = statuses.flatMap(({ variant }) => [`bg-${variant}`, `text-${variant}-foreground`]);
  await page.addStyleTag({ content: await buildConsumerCss({ candidates }) });
  for (const { label, background, foreground } of statuses) {
    const badge = page.getByText(label, { exact: true });
    await expect(badge).toHaveCSS("background-color", background);
    await expect(badge).toHaveCSS("color", foreground);
  }
});

test("base-only overrides update controls and scoped roles across CSS imports", async ({ page }) => {
  const css = await buildConsumerCss({ candidates: ["bg-primary", "text-primary-foreground"] });
  const overrides = `:root {
    --base-primary: 120 100% 25%;
    --base-gray-200: 120 100% 25%;
  }
  :root[data-color-scheme="dark"] { --base-primary: 120 100% 75%; }
  #scoped {
    --base-primary: 240 100% 50%;
    --base-white: 60 100% 75%;
    --base-black: 240 100% 25%;
    --base-gray-200: 120 100% 25%;
  }`;
  for (const overridesFirst of [true, false]) {
    await page.setContent(`<!doctype html>
      <button id="root" style="background-color: hsl(var(--primary)); color: hsl(var(--primary-foreground)); border: 1px solid hsl(var(--border-primary))">Root</button>
      <div id="scoped" data-theme="custom" data-color-scheme="light">
        <span id="child" style="background-color: hsl(var(--surface-primary)); color: hsl(var(--text-primary)); border: 1px solid hsl(var(--border-primary))">Scoped</span>
        <button id="scoped-action" style="background-color: hsl(var(--primary)); color: hsl(var(--primary-foreground))">Action</button>
      </div>`);
    for (const content of overridesFirst ? [overrides, css] : [css, overrides]) {
      await page.addStyleTag({ content });
    }
    await expect(page.locator("#root")).toHaveCSS("background-color", "rgb(0, 128, 0)");
    await expect(page.locator("#root")).toHaveCSS("color", "rgb(255, 255, 255)");
    await expect(page.locator("#root")).toHaveCSS("border-color", "rgb(0, 128, 0)");
    await expect(page.locator("#child")).toHaveCSS("background-color", "rgb(255, 255, 128)");
    await expect(page.locator("#child")).toHaveCSS("color", "rgb(0, 0, 128)");
    await expect(page.locator("#child")).toHaveCSS("border-color", "rgb(0, 128, 0)");
    await expect(page.locator("#scoped-action")).toHaveCSS("background-color", "rgb(0, 0, 255)");
    await page.evaluate(() => { document.documentElement.dataset.colorScheme = "dark"; });
    await expect(page.locator("#root")).toHaveCSS("background-color", "rgb(128, 255, 128)");
    await expect(page.locator("#root")).toHaveCSS("color", "rgb(15, 23, 41)");
    await expect(page.locator("#child")).toHaveCSS("background-color", "rgb(255, 255, 128)");
    await expect(page.locator("#child")).toHaveCSS("color", "rgb(0, 0, 128)");
    await expect(page.locator("#scoped-action")).toHaveCSS("background-color", "rgb(0, 0, 255)");
  }
});

test("indeterminate icons remain visible inside cards and dialogs", async ({
  page,
}) => {
  await page.goto(
    "/iframe.html?id=components-checkbox--inside-containers&viewMode=story"
  );
  const cardCheckbox = page.getByRole("checkbox", {
    name: "Partially selected in card",
  });
  await expect(cardCheckbox).toHaveAttribute("aria-checked", "mixed");
  await expect(cardCheckbox.locator("[data-mixed-icon]")).toBeVisible();
  await expect(cardCheckbox.locator("[data-check-icon]")).toBeHidden();
  await page.getByRole("button", { name: "Open checkbox dialog" }).click();
  const dialogCheckbox = page.getByRole("checkbox", {
    name: "Partially selected in dialog",
  });
  await expect(dialogCheckbox).toHaveAttribute("aria-checked", "mixed");
  await expect(dialogCheckbox.locator("[data-mixed-icon]")).toBeVisible();
  await expect(dialogCheckbox.locator("[data-check-icon]")).toBeHidden();
});

test("exported variant helpers include the standalone component baseline", async ({
  page,
}) => {
  const api = await import(new URL("../dist/index.js", import.meta.url).href);
  await page.setContent(
    '<!doctype html><a id="button-helper" href="#example">Link action</a><div id="badge-helper">Status</div>'
  );
  await page.locator("#button-helper").evaluate((element, classes) => {
    element.setAttribute("class", classes);
  }, api.buttonVariants({ variant: "outline" }));
  await page.locator("#badge-helper").evaluate((element, classes) => {
    element.setAttribute("class", classes);
  }, api.badgeVariants({ variant: "outline" }));
  await page.addStyleTag({ content: await buildConsumerCss() });
  for (const selector of ["#button-helper", "#badge-helper"]) {
    const helper = page.locator(selector);
    await expect(helper).toHaveCSS("border-style", "solid");
    await expect(helper).toHaveCSS("border-width", "1px");
    await expect(helper).toHaveCSS("box-sizing", "border-box");
    await expect(helper).toHaveCSS("font-family", /system-ui/);
  }
});

for (const theme of ["comal", "workbench"] as const) {
  test(`scoped ${theme} palettes set the native color scheme independently of the document`, async ({ page }) => {
    for (const [outer, inner] of [
      ["dark", "light"],
      ["light", "dark"],
    ]) {
      const schemeAttribute = theme === "workbench" && inner === "dark" ? "" : ` data-color-scheme="${inner}"`;
      await page.setContent(
        `<!doctype html><div id="scoped-theme" data-theme="${theme}"${schemeAttribute}><input aria-label="Native field" /></div>`
      );
      await page.evaluate((scheme) => {
        document.documentElement.dataset.colorScheme = scheme;
      }, outer);
      await page.addStyleTag({ content: await buildConsumerCss({ theme }) });
      await expect(page.locator("html")).toHaveCSS("color-scheme", outer);
      await expect(page.locator("#scoped-theme")).toHaveCSS("color-scheme", inner);
      await expect(page.getByRole("textbox", { name: "Native field" })).toHaveCSS("color-scheme", inner);
    }
  });
}

test("category color roles stay independent", async ({ page }) => {
  const api = await import(new URL("../dist/index.js", import.meta.url).href);
  const candidates = [
    "bg-primary", "bg-secondary", "bg-accent", "text-primary-foreground",
    "text-secondary-foreground", "hover:bg-accent", "hover:text-accent-foreground",
    "surface-primary", "surface-tertiary", "surface-inverse", "text-primary", "text-inverse",
    "border-primary",
  ];
  for (const theme of ["base", "comal"] as const) {
    const css = await buildConsumerCss({ candidates, theme: theme === "base" ? undefined : theme });
    for (const scheme of ["light", "dark"]) {
      await page.setContent(`<!doctype html>
        <html data-theme="${theme}" data-color-scheme="${scheme}"><body>
          <div id="roles" class="comal-ui surface-primary text-primary border border-primary">Primary roles</div>
          <div id="tertiary" class="surface-tertiary text-primary">Tertiary surface</div>
          <div id="accent" class="bg-accent">Accent background</div>
          <div id="inverse" class="surface-inverse text-inverse">Inverse roles</div>
          <div id="brand" class="bg-primary">Brand action</div>
          ${renderToStaticMarkup(createElement(api.Button, { id: "component" }, "Component action"))}
          ${renderToStaticMarkup(createElement(api.Button, { id: "secondary-component", variant: "secondary" }, "Secondary action"))}
          ${renderToStaticMarkup(createElement(api.Button, { id: "accent-component", variant: "outline" }, "Context action"))}
          <div id="scope" data-theme="custom" data-color-scheme="light" style="--base-white: 240 100% 25%; --base-black: 60 100% 75%; --base-gray-200: 120 100% 25%; --base-tertiary: 120 100% 25%">
            <div id="scoped" class="surface-primary text-primary border-primary">Scoped roles</div>
            <div id="scoped-tertiary" class="surface-tertiary">Scoped accent surface</div>
          </div>
        </body></html>`);
      await page.addStyleTag({ content: css });
      const dark = scheme === "dark";
      const surface = theme === "comal"
        ? dark ? "rgb(29, 27, 25)" : "rgb(246, 244, 238)"
        : dark ? "rgb(16, 20, 30)" : "rgb(255, 255, 255)";
      const text = theme === "comal"
        ? dark ? "rgb(246, 244, 238)" : "rgb(36, 32, 30)"
        : dark ? "rgb(255, 255, 255)" : "rgb(15, 23, 41)";
      const border = theme === "comal"
        ? dark ? "rgb(127, 120, 113)" : "rgb(115, 108, 100)"
        : dark ? "rgb(135, 145, 166)" : "rgb(108, 121, 147)";
      const roles = page.locator("#roles");
      await expect(roles).toHaveCSS("background-color", surface);
      await expect(roles).toHaveCSS("color", text);
      await expect(roles).toHaveCSS("border-color", border);
      const tertiary = theme === "comal"
        ? dark ? "rgb(61, 73, 49)" : "rgb(206, 217, 196)"
        : dark ? "rgb(28, 41, 64)" : "rgb(239, 246, 255)";
      await expect(page.locator("#tertiary")).toHaveCSS("background-color", tertiary);
      await expect(page.locator("#tertiary")).toHaveCSS("color", text);
      const accent = await page.locator("#accent").evaluate((element) =>
        getComputedStyle(element).backgroundColor
      );
      await page.mouse.move(0, 0);
      const secondary = await page.getByRole("button", { name: "Secondary action", exact: true }).evaluate(
        async (element) => {
          await Promise.all(element.getAnimations().map((animation) => animation.finished));
          return getComputedStyle(element).backgroundColor;
        }
      );
      const contextAction = page.getByRole("button", { name: "Context action", exact: true });
      await contextAction.hover();
      await expect(contextAction).toHaveCSS("background-color", accent);
      expect(accent).not.toBe(secondary);
      await expect(page.locator("#scoped-tertiary")).toHaveCSS("background-color", "rgb(0, 128, 0)");
      const action = theme === "comal"
        ? dark ? "rgb(219, 149, 128)" : "rgb(155, 60, 34)"
        : dark ? "rgb(131, 176, 248)" : "rgb(23, 84, 207)";
      await expect(page.locator("#brand")).toHaveCSS("background-color", action);
      await expect(page.locator("#component")).toHaveCSS("background-color", action);
      const actionForeground = dark
        ? theme === "comal" ? "rgb(36, 32, 30)" : "rgb(15, 23, 41)"
        : theme === "comal" ? "rgb(246, 244, 238)" : "rgb(255, 255, 255)";
      await expect(page.locator("#component")).toHaveCSS("color", actionForeground);
      await expect(page.locator("#inverse")).toHaveCSS("background-color", text);
      await expect(page.locator("#inverse")).toHaveCSS("color", actionForeground);
      await expect(page.locator("#scoped")).toHaveCSS("background-color", "rgb(0, 0, 128)");
      await expect(page.locator("#scoped")).toHaveCSS("color", "rgb(255, 255, 128)");
      await expect(page.locator("#scoped")).toHaveCSS("border-color", "rgb(0, 128, 0)");
      await page.evaluate(() => {
        document.documentElement.style.setProperty("--base-primary", "120 100% 25%");
        document.documentElement.style.setProperty("--base-tertiary", "240 100% 50%");
      });
      await expect(page.locator("#brand")).toHaveCSS("background-color", "rgb(0, 128, 0)");
      await expect(page.locator("#component")).toHaveCSS("background-color", "rgb(0, 128, 0)");
      await expect(page.locator("#tertiary")).toHaveCSS("background-color", "rgb(0, 0, 255)");
      await expect(page.locator("#accent")).toHaveCSS("background-color", accent);
      await expect(page.locator("#scoped-tertiary")).toHaveCSS("background-color", "rgb(0, 128, 0)");
      await expect(roles).toHaveCSS("background-color", surface);
      await expect(roles).toHaveCSS("color", text);
      await expect(roles).toHaveCSS("border-color", border);
    }
  }
});

test("Tailwind 4 category roles support opacity, interaction, and responsive variants", async ({ page }) => {
  const css = await buildConsumerCss({ candidates: [
    "surface-primary/50", "text-primary/50", "border-primary/50",
    "surface-primary/[0.25]",
    "surface-primary", "hover:surface-secondary", "focus:text-inverse", "md:surface-inverse",
  ] });
  await page.setContent(`<!doctype html>
    <div id="alpha" class="surface-primary/50 text-primary/50 border-primary/50">Transparent roles</div>
    <div id="arbitrary-alpha" class="surface-primary/[0.25]">Arbitrary opacity</div>
    <button id="state" class="surface-primary hover:surface-secondary focus:text-inverse">States</button>
    <div id="responsive" class="surface-primary md:surface-inverse">Responsive surface</div>`);
  await page.addStyleTag({ content: css });
  await expect(page.locator("#alpha")).toHaveCSS("background-color", "rgba(255, 255, 255, 0.5)");
  await expect(page.locator("#alpha")).toHaveCSS("color", "rgba(15, 23, 41, 0.5)");
  await expect(page.locator("#alpha")).toHaveCSS("border-color", "rgba(108, 121, 147, 0.5)");
  await expect(page.locator("#arbitrary-alpha")).toHaveCSS("background-color", "rgba(255, 255, 255, 0.25)");
  await page.locator("#state").hover();
  await expect(page.locator("#state")).toHaveCSS("background-color", "rgb(237, 239, 243)");
  await page.locator("#state").focus();
  await expect(page.locator("#state")).toHaveCSS("color", "rgb(255, 255, 255)");
  await page.setViewportSize({ width: 600, height: 800 });
  await expect(page.locator("#responsive")).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await page.setViewportSize({ width: 1100, height: 800 });
  await expect(page.locator("#responsive")).toHaveCSS("background-color", "rgb(15, 23, 41)");
});

// The published theme must preserve sibling colors and ordinary application overrides.
test("Cobalto scopes the published palette", async ({ page }) => {
  const css = await buildConsumerCss({ candidates: ["surface-primary", "text-primary", "text-secondary", "border-primary"], theme: "cobalto" });
  await page.goto("/iframe.html");
  await page.setContent(`
    <div id="neutral" class="comal-ui surface-primary text-primary">Neutral</div>
    <section id="cobalto" data-theme="cobalto" data-color-scheme="light">
      <div id="paper" class="comal-ui surface-primary text-primary">Paper</div>
      <p id="ink" class="text-secondary">Secondary ink</p>
      <button class="comal-ui rounded-md border border-primary">Control</button>
    </section>`);
  await page.addStyleTag({ content: css });
  await expect(page.locator("#neutral")).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await expect(page.locator("#paper")).toHaveCSS("background-color", "rgb(249, 248, 242)");
  await expect(page.locator("#paper")).toHaveCSS("color", "rgb(7, 61, 181)");
  await expect(page.locator("#ink")).toHaveCSS("color", "rgb(60, 84, 129)");
  await expect(page.getByRole("button", { name: "Control" })).toHaveCSS("border-radius", "0px");
  await expect(page.locator("#paper")).toHaveCSS("font-family", "Arial, Helvetica, sans-serif");
  await page.locator("#cobalto").evaluate((element) => { element.dataset.colorScheme = "dark"; });
  await expect(page.locator("#paper")).toHaveCSS("background-color", "rgb(9, 21, 44)");
  await expect(page.locator("#paper")).toHaveCSS("color", "rgb(249, 248, 242)");
  await expect(page.locator("#neutral")).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await page.addStyleTag({ content: '[data-theme="cobalto"] { --base-white: 0 0% 100%; }' });
  await expect(page.locator("#paper")).toHaveCSS("color", "rgb(255, 255, 255)");
});

test("Matrix scopes its palette and native color scheme", async ({ page }) => {
  const css = await buildConsumerCss({ candidates: ["surface-primary", "text-primary", "bg-primary", "text-primary-foreground"], theme: "matrix" });
  await page.goto("/iframe.html");
  await page.setContent(`
    <div id="neutral" class="comal-ui surface-primary text-primary">Neutral</div>
    <section id="matrix" data-theme="matrix" data-color-scheme="dark">
      <div id="terminal" class="comal-ui surface-primary text-primary">Terminal</div>
      <button class="comal-ui bg-primary text-primary-foreground">Continue</button>
      <input aria-label="Native field" />
    </section>`);
  await page.addStyleTag({ content: css });
  const terminal = page.locator("#terminal");
  const action = page.getByRole("button", { name: "Continue" });
  await expect(terminal).toHaveCSS("background-color", "rgb(6, 14, 10)");
  await expect(terminal).toHaveCSS("font-family", /monospace/);
  await expect(action).toHaveCSS("background-color", "rgb(77, 255, 121)");
  await expect(action).toHaveCSS("color", "rgb(6, 14, 10)");
  await expect(page.getByRole("textbox")).toHaveCSS("color-scheme", "dark");
  await page.locator("#matrix").evaluate((element) => { element.dataset.colorScheme = "light"; });
  await expect(terminal).toHaveCSS("background-color", "rgb(241, 248, 243)");
  await expect(action).toHaveCSS("background-color", "rgb(9, 113, 44)");
  await expect(page.getByRole("textbox")).toHaveCSS("color-scheme", "light");
  await expect(page.locator("#neutral")).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await page.addStyleTag({ content: '[data-theme="matrix"] { --base-primary: 0 0% 0%; }' });
  await expect(action).toHaveCSS("background-color", "rgb(0, 0, 0)");
});

test("Comal's public CSS import preserves readable primary and hover states with Tailwind 4", async ({ page }) => {
  const css = await buildConsumerCss({ candidates: ["bg-primary", "text-primary-foreground", "hover:bg-primary-hover"], theme: "comal" });
  await page.goto("/iframe.html");
  await page.setContent('<section data-theme="comal" data-color-scheme="light"><button class="comal-ui bg-primary text-primary-foreground hover:bg-primary-hover">Continue</button></section>');
  await page.addStyleTag({ content: css });
  const button = page.getByRole("button", { name: "Continue" });
  for (const scheme of ["light", "dark"]) {
    await page.mouse.move(1000, 700);
    await page.locator("section").evaluate((element, value) => { element.dataset.colorScheme = value; }, scheme);
    await expect(button).toHaveCSS("background-color", scheme === "light" ? "rgb(155, 60, 34)" : "rgb(219, 149, 128)");
    await button.hover();
    await expect(button).toHaveCSS("background-color", scheme === "light" ? "rgb(134, 52, 29)" : "rgb(227, 172, 156)");
    const results = await new AxeBuilder({ page })
      .include("section")
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(results.violations).toEqual([]);
  }
});

for (const recipe of [
  { theme: "cobalto", link: "Explore the notebook", target: "#cobalto-details", width: "558px" },
  { theme: "comal", link: "Explore the workshop", target: "#comal-session", width: "1100px" },
  { theme: "matrix", link: "Explore the protocol", target: "#matrix-protocol", width: "1100px" },
  { theme: "la-viuda", link: "Shop the harvest", target: "#la-viuda-ranch", width: "1100px" },
  { theme: "workbench", link: "Screening details", target: "#workbench-screening-details", width: "920px" },
  { theme: "ledger", link: "View spending transactions", target: "#ledger-transactions", width: "960px" },
] as const) {
  for (const scheme of ["light", "dark"]) {
    for (const consumer of ["storybook", "tailwind4"]) {
      test(`${recipe.theme} recipe preserves layout and focus in ${scheme} with ${consumer}`, async ({ page }) => {
        await page.setViewportSize({ width: 375, height: 812 });
        await page.goto(`/iframe.html?id=recipes-${recipe.theme}--default&viewMode=story&globals=theme:${recipe.theme};scheme:${scheme}`);
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
        if (consumer === "tailwind4") {
          // Compile the actual rendered classes against the public CSS exports.
          // Recreate the page without catalog styles to catch missing mappings,
          // layering problems, and reliance on Storybook-only CSS.
          const { markup, candidates } = await page.getByRole("article").evaluate((article) => ({
            markup: article.outerHTML,
            candidates: [...new Set([article, ...article.querySelectorAll("*")]
              .flatMap((element) => [...element.classList]))],
          }));
          const css = await buildConsumerCss({ candidates, theme: recipe.theme });
          await page.setContent(`<!doctype html><html data-theme="${recipe.theme}" data-color-scheme="${scheme}"><body>${markup}</body></html>`);
          await page.addStyleTag({ content: css });
        }
        const article = page.getByRole("article");
        await expect(article).toHaveCSS("max-width", recipe.width);
        await expect(article).toHaveCSS("color-scheme", scheme);
        await page.setViewportSize({ width: 1100, height: 900 });
        const displaySize = await article.getByRole("heading", { level: 1 }).evaluate(
          (element) => parseFloat(getComputedStyle(element).fontSize)
        );
        if (recipe.theme === "comal") {
          // Comal keeps one display size at every viewport width.
          expect(displaySize).toBe(36);
          const columns = await article.locator("section[aria-labelledby='comal-title']").evaluate(
            (element) => getComputedStyle(element.parentElement!).gridTemplateColumns.split(" ").length
          );
          expect(columns).toBe(2);
        } else {
          expect(displaySize).toBeGreaterThan(50);
        }
        await page.setViewportSize({ width: 375, height: 812 });
        if (recipe.theme === "cobalto") {
          await expect(article.locator("figcaption")).toHaveCSS("font-family", /Georgia/);
        }
        expect(await article.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
        await page.keyboard.press("Tab");
        if (recipe.theme === "la-viuda") {
          await expect(page.getByRole("link", { name: "Basket (2)" })).toBeFocused();
          await page.keyboard.press("Tab");
        }
        await expect(page.getByRole("link", { name: recipe.link })).toBeFocused();
        await page.keyboard.press("Enter");
        const target = page.locator(recipe.target);
        await expect(target).toBeFocused();
        await expect(target).toHaveCSS("outline-style", "solid");
        expect(await target.evaluate((element) => parseFloat(getComputedStyle(element).outlineWidth))).toBeGreaterThan(0);
        const results = await new AxeBuilder({ page }).include("article")
          .withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
        expect(results.violations).toEqual([]);
      });
    }
  }
}

test("shared typography roles compose and inherit scoped tokens", async ({ page }) => {
  // Load generated output at runtime so type checking works before the build.
  const { cn, Button }: typeof import("../src/index") = await import(
    new URL("../dist/index.js", import.meta.url).href
  );
  const roles = ["display", "title", "subtitle", "body", "label", "caption", "eyebrow"];
  const candidates = [...roles.map((role) => `text-${role}`), "text-secondary", "font-medium", "md:text-title"];
  const css = await buildConsumerCss({ candidates });
  const button = renderToStaticMarkup(createElement(Button, {
    variant: "ghost", className: "text-label text-secondary",
  }, "Typography control"));
  await page.setContent(`<!doctype html>
    <section data-theme="custom" data-color-scheme="light" style="--font-sans: Arial; --font-heading: Georgia; --font-size-xs: 1rem; --type-display-size: 2.5rem; --type-display-weight: 800; --type-title-size: 2rem; --type-title-weight: 700; --type-title-tracking: -0.025em; --base-gray-600: 120 100% 25%">
      ${roles.map((role) => `<p id="type-${role}" class="${cn(`text-${role}`, "text-secondary")}">Shared typography</p>`).join("")}
      <p id="type-override" class="text-display font-medium">Local weight</p>
      <p id="type-responsive" class="text-body md:text-title">Responsive role</p>
      ${button}
    </section>`);
  await page.addStyleTag({ content: css });
  const display = page.locator("#type-display");
  await expect(display).toHaveCSS("font-size", "40px");
  await expect(display).toHaveCSS("font-family", "Georgia");
  await expect(display).toHaveCSS("font-weight", "800");
  await expect(display).toHaveCSS("line-height", "44px");
  await expect(display).toHaveCSS("letter-spacing", "-1.6px");
  await expect(display).toHaveCSS("color", "rgb(0, 128, 0)");
  await expect(page.locator("#type-title")).toHaveCSS("font-size", "32px");
  // Panel titles follow the theme's title style at their own fixed size.
  const subtitle = page.locator("#type-subtitle");
  await expect(subtitle).toHaveCSS("font-size", "20px");
  await expect(subtitle).toHaveCSS("font-family", "Georgia");
  await expect(subtitle).toHaveCSS("font-weight", "700");
  await expect(subtitle).toHaveCSS("letter-spacing", "-0.5px");
  await expect(page.locator("#type-body")).toHaveCSS("font-size", "16px");
  await expect(page.locator("#type-body")).toHaveCSS("line-height", "24px");
  await expect(page.locator("#type-label")).toHaveCSS("font-size", "13px");
  await expect(page.locator("#type-caption")).toHaveCSS("font-size", "16px");
  await expect(page.locator("#type-caption")).toHaveCSS("font-family", "Arial");
  await expect(page.locator("#type-eyebrow")).toHaveCSS("letter-spacing", "1.6px");
  await expect(page.locator("#type-eyebrow")).toHaveCSS("text-transform", "none");
  await expect(page.locator("#type-override")).toHaveCSS("font-weight", "500");
  await expect(page.locator("#type-override")).toHaveCSS("font-size", "40px");
  await expect(page.getByRole("button", { name: "Typography control" })).toHaveCSS("font-size", "13px");
  await expect(page.getByRole("button", { name: "Typography control" })).toHaveCSS("color", "rgb(0, 128, 0)");
  await page.setViewportSize({ width: 600, height: 800 });
  await expect(page.locator("#type-responsive")).toHaveCSS("font-size", "16px");
  await page.setViewportSize({ width: 1100, height: 800 });
  await expect(page.locator("#type-responsive")).toHaveCSS("font-size", "32px");
});

test("popover cycles focus and allows outside interaction only in non-modal mode", async ({ page }) => {
  await page.goto("/iframe.html?id=components-popover--default&viewMode=story");
  const trigger = page.getByRole("button", { name: "Edit dimensions" });
  await trigger.focus();
  await page.keyboard.press("Enter");
  const content = page.getByRole("dialog", { name: "Dimensions" });
  await expect(page.getByRole("textbox", { name: "Width" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Done" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("textbox", { name: "Width" })).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(page.getByRole("button", { name: "Done" })).toBeFocused();
  await page.getByRole("button", { name: "Continue editing" }).click();
  await expect(content).not.toBeVisible();
  await expect(page.getByRole("button", { name: "Continue editing" })).toBeFocused();
  await trigger.click();
  const results = await new AxeBuilder({ page }).include('[role="dialog"]').withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  expect(results.violations).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();

  await page.goto("/iframe.html?id=components-popover--modal&viewMode=story");
  await page.getByRole("button", { name: "Review changes" }).click();
  const close = page.getByRole("button", { name: "Finish review" });
  await expect(close).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(close).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(close).toBeFocused();
  await page.getByText("Review changes", { exact: true }).focus();
  await expect(close).toBeFocused();
  await close.click();
  await expect(page.getByRole("button", { name: "Review changes" })).toBeFocused();
});

test("popover enter animation follows the named offset", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/iframe.html?id=components-popover--default&viewMode=story");
  await page.addStyleTag({
    content: ':root { --space-xs: 12px; } [role="dialog"] { animation-duration: 5s !important; }',
  });
  await page.getByRole("button", { name: "Edit dimensions" }).click();
  const content = page.getByRole("dialog", { name: "Dimensions" });
  await expect(content).toHaveAttribute("data-side", "bottom");
  await expect.poll(() => content.evaluate((element) => {
    const enter = element.getAnimations().find(
      (animation) => animation instanceof CSSAnimation && animation.animationName === "enter"
    );
    if (!enter) return null;
    enter.pause();
    enter.currentTime = 0;
    return new DOMMatrixReadOnly(getComputedStyle(element).transform).m42;
  })).toBe(-12);
});

test("popover supports a custom anchor and reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/iframe.html?id=components-popover--custom-anchor&viewMode=story");
  const anchor = page.getByRole("region", { name: "Delivery card" });
  await page.getByRole("button", { name: "Delivery details" }).click();
  const content = page.getByRole("dialog", { name: "Delivery details" });
  await expect(content).toHaveCSS("animation-name", "none");
  await expect.poll(async () => {
    const cardBounds = await anchor.boundingBox();
    const contentBounds = await content.boundingBox();
    if (!cardBounds || !contentBounds) return null;
    return Math.round(contentBounds.y - cardBounds.y - cardBounds.height);
  }).toBe(4);
});

test("popover and dropdown menu inherit scoped portal tokens using published CSS", async ({ page }) => {
  await page.setViewportSize({ width: 280, height: 320 });
  await mountScopedPortals(page);
  const trigger = page.getByRole("button", { name: "Scoped details", exact: true });
  await trigger.evaluate((element) => {
    element.style.position = "fixed";
    element.style.right = "0";
    element.style.bottom = "0";
  });
  await trigger.click();
  const content = page.getByRole("dialog", { name: "Scoped details" });
  await expect(content).toHaveCSS("background-color", "rgb(46, 43, 41)");
  await expect(content).toHaveCSS("z-index", "60");
  await expect(content).toHaveAttribute("data-side", "top");
  await expect(content).toBeVisible();
  const bounds = await content.boundingBox();
  expect(bounds).not.toBeNull();
  expect(bounds!.x).toBeGreaterThanOrEqual(0);
  expect(bounds!.y).toBeGreaterThanOrEqual(0);
  expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(280);
  expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(320);
  // Focus remains usable after collision handling and scrolling constraints.
  await page.getByRole("button", { name: "Close scoped details" }).click();
  await expect(trigger).toBeFocused();

  await page.getByRole("button", { name: "Scoped actions" }).click();
  const menu = page.getByRole("menu", { name: "Scoped actions" });
  await expect(menu).toBeVisible();
  await expect(menu).toHaveCSS("background-color", "rgb(46, 43, 41)");
  await expect(menu).toHaveCSS("border-top-left-radius", "12px");
});

test("combobox keeps filtered options while closing and preserves keyboard focus", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/iframe.html?id=components-combobox--default&viewMode=story");
  const input = page.getByRole("combobox", { name: "Material" });
  await input.focus();
  await expect(page.getByRole("listbox")).toBeVisible();
  await expect(input).toBeFocused();
  await page.keyboard.press("ArrowUp");
  await expect(input).toHaveCSS("--tw-ring-offset-width", "0px");
  const activeId = await input.getAttribute("aria-activedescendant");
  expect(activeId).toBeTruthy();
  await expect(page.getByRole("option", { name: "Paper" })).toHaveAttribute("id", activeId!);
  await expect(page.getByRole("option", { name: "Paper" })).not.toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  const results = await new AxeBuilder({ page }).include(".catalog-canvas").include('[role="listbox"]')
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  expect(results.violations).toEqual([]);
  await input.fill("pa");
  await page.keyboard.press("ArrowDown");
  const closingOptions = await page.evaluateHandle(() => {
    const list = document.querySelector('[role="listbox"]');
    if (!list) throw new Error("Expected the filtered options to be open.");
    const samples: string[][] = [];
    const observer = new MutationObserver(() => {
      if (!list.isConnected) {
        observer.disconnect();
      } else if (list.parentElement?.getAttribute("data-state") === "closed") {
        samples.push([...list.querySelectorAll('[role="option"]')].map((option) => option.textContent ?? ""));
      }
    });
    observer.observe(document.body, { subtree: true, childList: true, attributes: true });
    return samples;
  });
  await page.keyboard.press("Enter");
  await expect(input).toHaveValue("Paper");
  await expect(input).toBeFocused();
  await expect(page.getByRole("listbox")).toHaveCount(0);
  const samples = await closingOptions.jsonValue();
  expect(samples.length).toBeGreaterThan(0);
  for (const options of samples) expect(options).toEqual(["Paper"]);
  await closingOptions.dispose();
  await input.click();
  await expect(page.getByRole("option", { name: "Clay" })).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Continue" })).toBeFocused();
  await expect(page.getByRole("listbox")).toHaveCount(0);
});

test("combobox nested in a dialog dismisses its popup before the dialog", async ({ page }) => {
  await page.goto("/iframe.html?id=components-combobox--inside-dialog&viewMode=story");
  const trigger = page.getByRole("button", { name: "Edit material" });
  await trigger.click();
  const input = page.getByRole("combobox", { name: "Material" });
  await expect(input).toBeFocused();
  await input.fill("pa");
  await page.getByRole("option", { name: "Paper" }).click();
  await expect(input).toHaveValue("Paper");
  await input.click();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("listbox")).toHaveCount(0);
  await expect(page.getByRole("dialog", { name: "Edit material" })).toBeVisible();
  await expect(input).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(trigger).toBeFocused();
});

for (const environment of ["iOS browser tab", "iOS standalone", "iPadOS standalone", "desktop standalone"] as const) {
  test(`Dialog and Drawer resolve the backdrop and keep combobox options clickable in ${environment}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript((mode) => {
      const isPhone = mode.startsWith("iOS");
      const isTablet = mode === "iPadOS standalone";
      Object.defineProperties(navigator, {
        userAgent: { value: isPhone ? "Mozilla/5.0 (iPhone)" : "Mozilla/5.0 (Macintosh)" },
        platform: { value: isPhone ? "iPhone" : "MacIntel" },
        maxTouchPoints: { value: isTablet ? 5 : 0 },
        standalone: { value: mode === "iOS standalone" },
      });
      const matchMedia = window.matchMedia.bind(window);
      window.matchMedia = (query) => {
        const result = matchMedia(query);
        if (query === "(display-mode: standalone)") {
          Object.defineProperty(result, "matches", { value: mode.endsWith("standalone") });
        }
        return result;
      };
    }, environment);
    await page.goto("/iframe.html?id=components-combobox--native-backdrop-debug&viewMode=story");
    const backdrop = page.getByRole("combobox", { name: "Backdrop mode" });
    const automaticNative = environment === "iOS standalone" || environment === "iPadOS standalone";

    for (const [mode, native] of [["automatic", automaticNative], [automaticNative ? "fixed" : "native", !automaticNative]] as const) {
      await backdrop.selectOption(mode);
      for (const kind of ["dialog", "drawer"]) {
        const trigger = page.getByRole("button", { name: `Open ${kind}` });
        await trigger.click();
        const modal = page.getByRole("dialog", { name: `Edit material in ${kind}` });
        await expect(page.locator("dialog:modal")).toHaveCount(native ? 1 : 0);
        const input = modal.getByRole("combobox", { name: "Material" });
        await input.fill("pa");
        const popupScope = native ? modal : page;
        await popupScope.getByRole("option", { name: "Paper" }).click();
        await expect(input).toHaveValue("Paper");
        await expect(input).toBeFocused();
        await expect(popupScope.getByRole("listbox")).toHaveCount(0);
        await input.click();
        await expect(input).toHaveAttribute("aria-expanded", "true");
        await popupScope.getByRole("option", { name: "Paper" }).hover();
        await page.keyboard.press("Escape");
        await expect(popupScope.getByRole("listbox")).toHaveCount(0);
        await expect(modal).toBeVisible();
        await expect(input).toBeFocused();
        await modal.getByRole("button", { name: "Close" }).click();
        await expect(modal).toHaveCount(0);
        await expect(trigger).toBeFocused();
      }
    }
  });
}

test("La Viuda keeps scoped surfaces and actions readable", async ({ page }) => {
  const api = await import(new URL("../dist/index.js", import.meta.url).href);
  const css = await buildConsumerCss({
    candidates: [
      "surface-primary", "text-primary", "bg-primary", "text-primary-foreground",
      "bg-secondary", "text-secondary-foreground", "bg-accent", "text-accent-foreground",
      "hover:bg-accent", "hover:text-accent-foreground",
    ],
    theme: "la-viuda",
  });
  await page.goto("/iframe.html");
  await page.setContent(`
    <div id="neutral" class="comal-ui surface-primary text-primary">Neutral</div>
    <section id="brand" data-theme="la-viuda" data-color-scheme="light">
      <div id="paper" class="comal-ui surface-primary text-primary">Paper</div>
      <button class="comal-ui bg-primary text-primary-foreground">Continue</button>
      ${renderToStaticMarkup(createElement(api.Button, { variant: "secondary" }, "Secondary action"))}
      ${renderToStaticMarkup(createElement(api.Button, { variant: "outline" }, "Context action"))}
      <div id="accent" class="bg-accent text-accent-foreground">Accent background</div>
      <input aria-label="Native field" />
    </section>`);
  await page.addStyleTag({ content: css });
  const paper = page.locator("#paper");
  const action = page.getByRole("button", { name: "Continue" });
  await expect(paper).toHaveCSS("background-color", "rgb(255, 244, 230)");
  await expect(paper).toHaveCSS("color", "rgb(41, 37, 31)");
  await expect(action).toHaveCSS("background-color", "rgb(169, 47, 25)");
  await expect(action).toHaveCSS("color", "rgb(255, 244, 230)");
  await page.locator("#brand").evaluate((element) => { element.dataset.colorScheme = "dark"; });
  await expect(paper).toHaveCSS("background-color", "rgb(37, 31, 24)");
  await expect(paper).toHaveCSS("color", "rgb(255, 244, 230)");
  await expect(action).toHaveCSS("background-color", "rgb(243, 173, 155)");
  await expect(action).toHaveCSS("color", "rgb(41, 37, 31)");
  await expect(page.getByRole("textbox")).toHaveCSS("color-scheme", "dark");
  await expect(page.locator("#neutral")).toHaveCSS("background-color", "rgb(255, 255, 255)");
  for (const scheme of ["light", "dark"]) {
    await page.locator("#brand").evaluate((element, value) => { element.dataset.colorScheme = value; }, scheme);
    await page.mouse.move(0, 0);
    const secondary = await page.getByRole("button", { name: "Secondary action", exact: true }).evaluate(
      async (element) => {
        await Promise.all(element.getAnimations().map((animation) => animation.finished));
        return getComputedStyle(element).backgroundColor;
      }
    );
    const accent = await page.locator("#accent").evaluate((element) => getComputedStyle(element).backgroundColor);
    const contextAction = page.getByRole("button", { name: "Context action", exact: true });
    await contextAction.hover();
    await expect(contextAction).toHaveCSS("background-color", accent);
    expect(accent).not.toBe(secondary);
  }
  await page.addStyleTag({ content: '[data-theme="la-viuda"] { --base-primary: 0 0% 100%; }' });
  await expect(action).toHaveCSS("background-color", "rgb(255, 255, 255)");
});

test("Comal workshop preferences use keyboard selection and native checkbox state", async ({ page }) => {
  await page.goto("/iframe.html?id=recipes-comal--default&viewMode=story");
  const session = page.getByRole("combobox", { name: "Choose a session" });
  await session.focus();
  await page.keyboard.press("Space");
  await expect(page.getByRole("option", { name: "Hand-building", exact: true })).toBeFocused();
  await page.keyboard.press("End");
  await expect(page.getByRole("option", { name: "Glazing and finishing", exact: true })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(session).toHaveText("Glazing and finishing");
  const kit = page.getByRole("checkbox", { name: "Include a starter kit" });
  await expect(kit).toBeChecked();
  await kit.focus();
  await page.keyboard.press("Space");
  await expect(kit).not.toBeChecked();
});

test("Matrix console reveals its local settings through keyboard tabs", async ({ page }) => {
  await page.goto("/iframe.html?id=recipes-matrix--default&viewMode=story&globals=scheme:light");
  await expectPreviewTheme(page, "matrix", "light");
  const log = page.getByRole("tab", { name: "Log", exact: true });
  const settings = page.getByRole("tab", { name: "Settings", exact: true });
  const selectedBackground = await readPrimaryColor(page);
  await expect(log).toHaveCSS("background-color", selectedBackground);
  await log.focus();
  await page.keyboard.press("ArrowRight");
  await expect(settings).toBeFocused();
  await expect(settings).toHaveCSS("background-color", selectedBackground);
  await expect(log).not.toHaveCSS("background-color", selectedBackground);
  await page.getByRole("textbox", { name: "Session name" }).fill("night-session");
  await page.getByRole("combobox", { name: "Output", exact: true }).click();
  await page.getByRole("option", { name: "Verbose", exact: true }).click();
  await expect(page.getByRole("combobox", { name: "Output", exact: true })).toHaveText("Verbose");
  const results = await new AxeBuilder({ page }).include("article")
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  expect(results.violations).toEqual([]);
});
