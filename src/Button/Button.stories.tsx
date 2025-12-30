import React from "react"
import type { StoryObj } from "@storybook/react"
import Button from "./Button"
import { Icon as XgIcon } from "../Icon"

const meta = {
  title: "component/Button",
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {},
  component: Button,
}

export default meta
type Story = StoryObj<typeof Button>

export const Primary: Story = {
  args: {
    id: "primary",
    type: "primary",
    onClick: (e) => {
      alert(e.currentTarget?.id)
    },
    style: {
      "--background": "var(--primary-100)",
      "--color": "var(--white)",
      "--pressed-background": "var(--primary-button-pressed)",
      "--pressed-color": "var(--white)",
      "--disabled-backgound": "var(--primary-25)",
      "--disabled-color": "var(--white)",
    } as React.CSSProperties,
  },
}

export const Secondary: Story = {
  args: {
    id: "secondary",
    type: "secondary",
    onClick: (e) => {
      alert(e.currentTarget?.id)
    },
  },
}

export const Line: Story = {
  args: {
    id: "line",
    type: "line",
    onClick: (e) => {
      alert(e.currentTarget?.id)
    },
  },
}

export const Grey: Story = {
  args: {
    id: "grey",
    type: "grey",
    onClick: (e) => {
      alert(e.currentTarget?.id)
    },
  },
}

export const Alert: Story = {
  args: {
    id: "alert",
    type: "alert",
    onClick: (e) => {
      alert(e.currentTarget?.id)
    },
  },
}

export const User: Story = {
  args: {
    id: "user",
    type: "user",
    onClick: (e) => {
      alert(e.currentTarget?.id)
    },
  },
}

export const Tab: Story = {
  args: {
    id: "tab",
    type: "tab",
    onClick: (e) => {
      alert(e.currentTarget?.id)
    },
  },
}

export const Icon: Story = {
  args: {
    id: "icon",
    type: "icon",
    size: "md",
    children: <XgIcon id="settings" />,
    onClick: (e) => {
      alert(e.currentTarget?.id)
    },
  },
}

// export const StyledButton: Story = {
//   args: {
//     id: "styled",
//     style: {
//       "--background": "var(--secondary-100)",
//       "--color": "var(--white)",
//       "--pressed-background": "var(--secondary-button-pressed)",
//       "--pressed-color": "var(--white)",
//       "--disabled-backgound": "var(--primary-25)",
//       "--disabled-color": "var(--white)",
//       "--border-color": "var(--grey-20)",
//     } as React.CSSProperties,
//   },
// }
