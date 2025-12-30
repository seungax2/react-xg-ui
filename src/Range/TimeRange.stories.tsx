import React from "react"
import type { StoryObj } from "@storybook/react"
import TimeRange from "./TimeRange"
import { getTimes } from "./const"

const meta = {
  title: "component/Range/TimeRange",
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {
    onChange: {
      table: {
        type: {
          summary: "({ from, to }) => void",
        },
      },
    },
  },
  component: TimeRange,
}

export default meta
type Story = StoryObj<typeof TimeRange>

const TimeRangeWithHooks = (args: any) => {
  const [fromTime, setFromTime] = React.useState<{
    name: string
    value: any
    [key: string]: any
  } | null>(args.from || null)
  const [toTime, setToTime] = React.useState<{
    name: string
    value: any
    [key: string]: any
  } | null>(args.to || null)

  return (
    <TimeRange
      {...args}
      from={fromTime}
      to={toTime}
      onChange={({ from, to }) => {
        setFromTime(from)
        setToTime(to)
      }}
    />
  )
}

const options = getTimes("ko")
export const Default: Story = {
  render: (args) => TimeRangeWithHooks(args),
}
export const DefaultValue: Story = {
  args: {
    from: options[3],
    to: options[30],
  },
}
export const FromDisabled: Story = {
  args: {
    fromDisabled: true,
    from: options[3],
    to: options[30],
  },
}
export const ToDisabled: Story = {
  args: {
    toDisabled: true,
    from: options[3],
    to: options[30],
  },
}
export const SideDisabled: Story = {
  args: {
    fromDisabled: true,
    toDisabled: true,
    from: options[10],
    to: options[33],
  },
}
export const SetMinUnit: Story = {
  args: {
    minUnit: 10,
    from: options[10],
    to: options[33],
  },
}
export const EnTime: Story = {
  args: {
    locale: "en",
  },
}
