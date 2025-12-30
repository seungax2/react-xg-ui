import React from "react"
import type { StoryObj } from "@storybook/react"
import Tab from "./Tab"

const meta = {
  title: "component/Tab",
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {},
  component: Tab,
}

export default meta
type Story = StoryObj<typeof Tab>

const tabData = [
  { id: "1", name: "tab1" },
  { id: "2", name: "tab2" },
  { id: "3", name: "tab3" },
]
const TabWithHooks = (args: any) => {
  const [selectedTabId, setSelectedTabId] = React.useState(tabData[0].id)
  return (
    <Tab
      {...args}
      selectedTabId={selectedTabId}
      data={tabData}
      onChange={(id) => setSelectedTabId(id)}
    />
  )
}

export const Default: Story = {
  render: (args) => TabWithHooks(args),
  args: {},
}

export const WhiteType: Story = {
  render: (args) => TabWithHooks(args),
  args: {
    type: "white",
  },
  parameters: {
    backgrounds: { default: "dark" },
  },
}

export const Disabled: Story = {
  render: (args) => TabWithHooks(args),
  args: { disabled: true },
}
