import React from "react"
import type { StoryObj } from "@storybook/react"
import DurationDatepicker from "./DurationDatepicker"

const meta = {
  title: "component/Date/DurationDatepicker",
  parameters: {},
  tags: ["autodocs"],
  argTypes: {
    date: {
      control: "date",
    },
    format: {
      description: "년, 월, 일의 format을 특수문자로 조합",
      table: {
        type: {
          summary: "yyyy | yy | YYYY | YY | mm | m | MM | M | dd | d | DD | D",
        },
      },
    },
  },
  component: DurationDatepicker,
}

export default meta
type Story = StoryObj<typeof DurationDatepicker>

const DayWithHooks = (args: any) => {
  const [startDate, setStartDate] = React.useState<Date | undefined>(undefined)
  const [endDate, setEndDate] = React.useState<Date | undefined>(undefined)

  return (
    <DurationDatepicker
      {...args}
      isDuration
      size="md"
      startDate={startDate}
      endDate={endDate}
      onChange={(start, end) => {
        setStartDate(start)
        setEndDate(end)
      }}
    />
  )
}

export const Day: Story = {
  render: (args) => DayWithHooks(args),
  args: {
    size: "md",
    type: "day",
    format: "YYYY.MM.DD",
  },
}

export const Month: Story = {
  render: (args) => DayWithHooks(args),
  args: {
    size: "md",
    type: "month",
    format: "YYYY.MM.DD",
  },
}

export const Year: Story = {
  render: (args) => DayWithHooks(args),
  args: {
    size: "md",
    type: "year",
    format: "YYYY.MM.DD",
  },
}

export const Time: Story = {
  render: (args) => DayWithHooks(args),
  args: {
    size: "md",
    type: "time",
    format: "YYYY.MM.DD hh:mm",
  },
}
