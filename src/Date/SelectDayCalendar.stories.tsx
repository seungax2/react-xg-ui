import React from "react"
import type { StoryObj } from "@storybook/react"
import SelectDayCalendar from "./SelectDayCalendar"

const meta = {
  title: "component/Date/SelectDayCalendar",
  parameters: {},
  tags: ["autodocs"],
  argTypes: {
    date: {
      control: "date",
    },
  },
  component: SelectDayCalendar,
}

export default meta
type Story = StoryObj<typeof SelectDayCalendar>

const DayWithHooks = (args: any) => {
  const [date, setDate] = React.useState<Date | undefined>(undefined)

  return (
    <SelectDayCalendar
      {...args}
      date={date}
      onChange={(date) => {
        setDate(date)
      }}
    />
  )
}

export const Day: Story = {
  render: (args) => DayWithHooks(args),
}
