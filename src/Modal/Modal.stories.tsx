import React from "react"
import type { StoryObj } from "@storybook/react"
import Modal from "./Modal"
import { Button } from "../Button"

const meta = {
  title: "component/Modal",
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {
    dimmBackground: {
      control: {
        type: "color",
        presetColors: ["#ff0000", "#00ff00", "#0000ff"],
      },
    },
  },
  component: Modal,
}

export default meta
type Story = StoryObj<typeof Modal>

const ModalWithHooks = (args: any) => {
  const [isOpen, setIsOpen] = React.useState(false)
  return (
    <>
      <Button onClick={() => setIsOpen(true)}>Modal open</Button>
      <Modal
        {...args}
        isShow={isOpen}
        close={() => setIsOpen(false)}
        style={{ width: "500px" }}
      >
        <div>HI</div>
      </Modal>
    </>
  )
}

export const Default: Story = {
  render: (args) => ModalWithHooks(args),
  args: {},
}

export const Paper: Story = {
  args: {
    title: "title",
    type: "paper",
    style: { width: "500px" },
    children: <div>Content</div>,
    buttonList: [],
  },
}

export const HasTitle: Story = {
  render: (args) => ModalWithHooks(args),
  args: {
    isShowDimm: true,
    title: "Title",
  },
}

export const HasCloseIcon: Story = {
  render: (args) => ModalWithHooks(args),
  args: {
    title: "Title",
    isShowDimm: true,
    isShowCloseIcon: true,
  },
}

export const ShowDimm: Story = {
  render: (args) => ModalWithHooks(args),
  args: {
    isShowDimm: true,
    dimmBackground: "var(--dimm-layer)",
  },
}

export const ButtonList: Story = {
  render: (args) => ModalWithHooks(args),
  args: {
    isShowDimm: true,
    buttonList: [
      "confirm",
      "reset",
      "cancel",
      <Button size="md" style={{ width: "90px" }} />,
    ],
    confirm: () => {
      alert("confirm")
    },
    reset: () => {
      alert("reset")
    },
  },
}
export const leftCustomButton: Story = {
  render: (args) => ModalWithHooks(args),
  args: {
    isShowDimm: true,
    buttonList: ["cancel"],
    customButtonEl: <Button size="md" style={{ width: "90px" }} />,
  },
}
