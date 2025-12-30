import React from "react"
import type { StoryObj } from "@storybook/react"
import Select from "./Select"
import { map, range, slice } from "lodash-es"
import { Icon } from "../Icon"

const meta = {
  title: "component/Select",
  parameters: {},
  tags: ["autodocs"],
  argTypes: {},
  component: Select,
}

export default meta
type Story = StoryObj<typeof Select>
type ItemProps = { name: string; value: any; [key: string]: any }
type ResponseProps = {
  [key: string]: any
}
type ServersideFnProps = {
  limit: number
  page: number
  add?: number
  [key: string]: any
}

const optionTestData = map(range(0, 50, 1), (id) => {
  return {
    value: id,
    name: `option ${id}`,
    ...(id === 0 && {
      render: ({ name, value }: any) => {
        return (
          <span style={{ display: "flex" }}>
            <Icon id="checkOn" />
            &nbsp;{name}
          </span>
        )
      },
    }),
  }
})
const getSelectData = ({ page, limit, add = 0 }: ServersideFnProps) => {
  const startIndex = page * limit
  const endIndex = startIndex + (limit + add)
  return new Promise<ResponseProps>(function (resolve, reject) {
    const data = slice(optionTestData, startIndex, endIndex)
    resolve({
      total: optionTestData.length,
      testList: data,
    })
  })
}

const SelectWithHooks = (args: any) => {
  const [selectedValue, setSelectedValue] = React.useState<ItemProps | null>(
    null
  )

  return (
    <Select
      {...args}
      value={selectedValue}
      onChange={(prop: ItemProps | null) => {
        setSelectedValue(prop)
      }}
      style={{ width: "200px" }}
      maxRow={5}
    />
  )
}

export const Default: Story = {
  render: (args) => SelectWithHooks(args),
  args: {
    options: optionTestData,
  },
}
export const Search: Story = {
  render: (args) => SelectWithHooks(args),
  args: {
    options: optionTestData,
    type: "search",
  },
}
export const PositionRight: Story = {
  render: (args) => SelectWithHooks(args),
  args: {
    options: optionTestData,
    left: "calc(100% + 8px)",
    top: 0,
  },
}
export const Error: Story = {
  render: (args) => SelectWithHooks(args),
  args: {
    options: optionTestData,
    isState: "error",
    errorMessage: "에러메세지",
  },
}
export const Multi: Story = {
  render: (args) => SelectWithHooks(args),
  args: {
    options: optionTestData,
    isMulti: true,
  },
}
export const ServersideOptions: Story = {
  render: (args) => SelectWithHooks(args),
  args: {
    hasAll: true,
    isServerSide: true,
    dataKey: "testList",
    serverSideFn: (prop) => getSelectData(prop),
  },
}
