import type { Preview } from "@storybook/react"
// 모든 stort들에 글로벌하게 적용될 포맷을 세팅
import "../src/assets/base.scss"

const preview: Preview = {
  parameters: {
    actions: { argTypesRegex: "^on[A-Z].*" },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/,
      },
    },
  },
}

export default preview
