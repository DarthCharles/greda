import tailwindcss from "@tailwindcss/vite";
import type { StorybookConfig } from "@storybook/react-vite";

const config: StorybookConfig = {
  stories: ["../src/stories/**/*.mdx", "../src/stories/**/*.stories.tsx"],
  addons: ["@storybook/addon-docs", "@storybook/addon-a11y"],
  framework: "@storybook/react-vite",
  docs: { autodocs: true },
  typescript: { reactDocgen: "react-docgen-typescript" },
  async viteFinal(config) {
    config.plugins = [...(config.plugins ?? []), tailwindcss()];
    // Keep the legacy package build's PostCSS plugins out of Storybook.
    config.css = { ...config.css, postcss: { plugins: [] } };
    return config;
  },
};
export default config;
