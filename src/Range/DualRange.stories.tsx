import React from "react"
import type { StoryObj } from "@storybook/react"
import DualRange from "./DualRange"

const meta = {
  title: "component/Range/DualRange",
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {},
  component: DualRange,
}

export default meta
type Story = StoryObj<typeof DualRange>

const DualRangeWithHooks = (args: any) => {
  const [fromValue, setFromValue] = React.useState(args.from || 0)
  const [toValue, setToValue] = React.useState(args.to || 0)

  return (
    <DualRange
      {...args}
      from={fromValue}
      to={toValue}
      onChange={({ from, to }) => {
        setFromValue(from)
        setToValue(to)
      }}
    />
  )
}

export const Default: Story = {
  render: (args) => DualRangeWithHooks(args),
}
export const DefaultValue: Story = {
  args: {
    from: 0,
    to: 80,
  },
}
export const FromDisabled: Story = {
  args: {
    fromDisabled: true,
    from: 0,
    to: 80,
  },
}
export const ToDisabled: Story = {
  args: {
    toDisabled: true,
    from: 0,
    to: 80,
  },
}
export const SideDisabled: Story = {
  args: {
    fromDisabled: true,
    toDisabled: true,
    from: 10,
    to: 80,
  },
}
export const SetUnit: Story = {
  args: {
    unit: "%",
    from: 10,
    to: 80,
  },
}
