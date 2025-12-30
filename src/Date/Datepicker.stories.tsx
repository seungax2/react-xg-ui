import React from "react"
import type { StoryObj } from "@storybook/react"
import Datepicker from "./Datepicker"

const meta = {
  title: "component/Date/Datepicker",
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
    timeLayoutDirection: {
      description: "type 이 `time` 일때 레이아웃을 변경하는 값",
      table: {
        type: {
          summary: "row | column",
        },
      },
    },
  },
  component: Datepicker,
}

export default meta
type Story = StoryObj<typeof Datepicker>

const DayWithHooks = (args: any) => {
  const [date, setDate] = React.useState(new Date())
  return (
    <Datepicker
      {...args}
      size="md"
      date={date}
      onChange={(day) => setDate(day)}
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
    format: "YYYY.MM.DD",
  },
}
