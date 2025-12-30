import React from "react"
import type { StoryObj } from "@storybook/react"
import Checkbox from "./Checkbox"

const meta = {
  title: "component/Checkbox",
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {},
  component: Checkbox,
}

export default meta
type Story = StoryObj<typeof Checkbox>

const CheckboxWithHooks = (args: any) => {
  const [isChecked, setIsChecked] = React.useState(false)
  return (
    <Checkbox
      {...args}
      checked={isChecked}
      onChange={(e) => setIsChecked(e.target.checked)}
    />
  )
}

export const Default: Story = {
  render: (args) => CheckboxWithHooks(args),
  args: { id: "checkbox", children: "checkbox" },
}
export const DefaultChecked: Story = {
  args: {
    id: "defaultChecked",
    defaultChecked: true,
    children: "default checked checkbox",
  },
}
export const DisabledDefault: Story = {
  args: {
    id: "disabledDefault",
    disabled: true,
    children: "disabled checkbox",
  },
}
export const DisabledChecked: Story = {
  args: {
    id: "disabledChecked",
    defaultChecked: true,
    disabled: true,
    children: "disabled checked checkbox",
  },
}

export const StyledCheckbox: Story = {
  args: {
    id: "styledCheckbox",
    children: "styled checkbox",
    defaultChecked: true,
    style: {
      "--color": "red",
      "--disable-color": "var(--grey-40)",
      "--disable-fill": "var(--grey-40)",
      "--font-weight": 500,
      "--font-size": "14px",
      "--line-height": "17px",
      "--label-gap": "4px",
    } as React.CSSProperties,
  },
}
