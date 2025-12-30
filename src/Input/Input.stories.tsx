import React from "react"
import type { StoryObj } from "@storybook/react"
import Input from "./Input"
import { Icon } from "../Icon"

const meta = {
  title: "component/Input",
  parameters: {},
  tags: ["autodocs"],
  argTypes: {
    roundPosition: {
      description:
        "type `decimal` 일때 소수점 자리수 (`0` 이거나 `null` 이면 제한 없음)",
    },
  },
  component: Input,
}

export default meta
type Story = StoryObj<typeof Input>

const InputWithHooks = (args: any) => {
  const [value, setValue] = React.useState(args.value || "")

  return (
    <Input
      {...args}
      value={value}
      onChange={({ value }) => {
        setValue(value || "")
      }}
      style={{ width: "300px" }}
    />
  )
}

export const Default: Story = {
  render: (args) => InputWithHooks(args),
  args: {
    type: "default",
  },
}

export const Search: Story = {
  render: (args) => InputWithHooks(args),
  args: {
    type: "search",
  },
}

export const IdInputHasUI: Story = {
  render: (args) => InputWithHooks(args),
  args: {
    type: "id",
    placeholder: "아이디를 입력해주세요.",
  },
}

export const PwInputHasUI: Story = {
  render: (args) => InputWithHooks(args),
  args: {
    type: "pw",
    placeholder: "비밀번호를 입력해주세요.",
  },
}

export const TypeIsPw: Story = {
  render: (args) => InputWithHooks(args),
  args: {
    type: "password",
    placeholder: "비밀번호를 입력해주세요.",
  },
}

export const RemovePwVisibleIcon: Story = {
  render: (args) => InputWithHooks(args),
  args: {
    type: "password",
    placeholder: "비밀번호를 입력해주세요.",
    hasHandlePwVisible: false,
  },
}

export const NumberWithComma: Story = {
  render: (args) => InputWithHooks(args),
  args: {
    type: "number",
  },
}

export const OnlyNumber: Story = {
  render: (args) => InputWithHooks(args),
  args: {
    type: "numberOnly",
  },
}

export const Decimal: Story = {
  render: (args) => InputWithHooks(args),
  args: {
    type: "decimal",
  },
}

export const Phone: Story = {
  render: (args) => InputWithHooks(args),
  args: {
    type: "phone",
    placeholder: "휴대폰번호를 입력해주세요.",
  },
}

export const BusinessNumber: Story = {
  render: (args) => InputWithHooks(args),
  args: {
    type: "businessNumber",
    placeholder: "사업자번호를 입력해주세요.",
  },
}

export const Disabled: Story = {
  render: (args) => InputWithHooks(args),
  args: {
    disabled: true,
    value: "hello",
  },
}

export const InputHasLabel: Story = {
  render: (args) => InputWithHooks(args),
  args: {
    label: "라벨",
  },
}

export const Error: Story = {
  render: (args) => InputWithHooks(args),
  args: {
    label: "라벨",
    isState: "error",
    errorMessage: "에러메세지",
  },
}

export const ValueIsRequired: Story = {
  render: (args) => InputWithHooks(args),
  args: {
    label: "라벨",
    isRequired: true,
  },
}

export const HasStartAdornment: Story = {
  render: (args) => InputWithHooks(args),
  args: {
    hasStartAdornment: true,
    startAdornmentEl: <Icon id="person" />,
  },
}

export const HasEndAdornment: Story = {
  render: (args) => InputWithHooks(args),
  args: {
    hasEndAdornment: true,
    endAdornmentEl: <Icon id="viewOn" />,
  },
}

export const HasAdornment: Story = {
  render: (args) => InputWithHooks(args),
  args: {
    hasStartAdornment: true,
    startAdornmentEl: <Icon id="person" />,
    hasEndAdornment: true,
    endAdornmentEl: <Icon id="viewOn" />,
  },
}

export const RegExp: Story = {
  render: (args) => InputWithHooks(args),
  args: {
    label: "영어, 숫자만 입력",
    regExp: /^[a-zA-Z0-9]*$/,
  },
}
