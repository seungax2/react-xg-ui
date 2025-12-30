import React from "react"
import type { StoryObj } from "@storybook/react"
import Switch from "./Switch"

const meta = {
  title: "component/Switch",
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {},
  component: Switch,
}

export default meta
type Story = StoryObj<typeof Switch>

const SwitchWithHooks = (args: any) => {
  const [isChecked, setIsChecked] = React.useState(false)
  return (
    <Switch
      {...args}
      checked={isChecked}
      onChange={(e) => setIsChecked(e.target.checked)}
    />
  )
}

export const Default: Story = {
  render: (args) => SwitchWithHooks(args),
  args: { id: "switch" },
}
export const DefaultChecked: Story = {
  args: {
    id: "defaultChecked",
    defaultChecked: true,
  },
}
export const DisabledDefault: Story = {
  args: {
    id: "disabledDefault",
    disabled: true,
  },
}
export const DisabledChecked: Story = {
  args: {
    id: "disabledChecked",
    defaultChecked: true,
    disabled: true,
  },
}
