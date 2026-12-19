import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "@playwright/test";
import { Combobox, ComboboxInput, Input, Textarea } from "../src/index";
import { buildConsumerCss } from "./tailwind-consumer";

const touch = { hasTouch: true, isMobile: true };

// Safari on iOS zooms the page when a focused field's text is smaller than 16px.
for (const { device, options, fontSize } of [
  { device: "a phone", options: { ...touch, viewport: { width: 390, height: 844 } }, fontSize: "16px" },
  { device: "a landscape phone", options: { ...touch, viewport: { width: 844, height: 390 } }, fontSize: "16px" },
  { device: "a tablet", options: { ...touch, viewport: { width: 1024, height: 1366 } }, fontSize: "16px" },
  { device: "a desktop with a mouse", options: { viewport: { width: 1100, height: 800 } }, fontSize: "13px" },
]) {
  test.describe(`on ${device}`, () => {
    test.use(options);

    test(`text fields use ${fontSize} text`, async ({ page }) => {
      await page.setContent(renderToStaticMarkup(createElement("main", null,
        createElement(Input, { "aria-label": "Name" }),
        createElement(Textarea, { "aria-label": "Notes" }),
        createElement(Combobox, { options: [], children: createElement(ComboboxInput, { "aria-label": "Ingredient" }) })
      )));
      await page.addStyleTag({ content: await buildConsumerCss() });

      await expect(page.getByRole("textbox", { name: "Name" })).toHaveCSS("font-size", fontSize);
      await expect(page.getByRole("textbox", { name: "Notes" })).toHaveCSS("font-size", fontSize);
      await expect(page.getByRole("combobox", { name: "Ingredient" })).toHaveCSS("font-size", fontSize);
    });
  });
}
