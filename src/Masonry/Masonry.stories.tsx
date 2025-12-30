import React from "react"
import type { StoryObj } from "@storybook/react"
import Masonry from "./Masonry"
import MasonryChildBox from "./MasonryChildBox"
import { map, random, range } from "lodash-es"

const meta = {
  title: "component/Masonry/Masonry",
  parameters: {
    componentSubtitle: "Masonry 레이아웃을 만드는 컴포넌트",
    layout: "centered",
  },
  // tags: ["autodocs"],
  argTypes: {},
  component: Masonry,
}

export default meta
type Story = StoryObj<typeof Masonry>

const boxData = map(range(0, 20, 1), (id) => {
  return {
    value: id,
    name: `box ${id + 1}`,
    height: [100, 80, 130, 50, 180][random(0, 3)],
  }
})

const MasonryWithHooks = (args: any) => {
  return (
    <div style={{ width: "1000px" }}>
      <Masonry columnWidth={250}>
        {map(boxData, (box, index) => (
          <MasonryChildBox
            key={index}
            style={{
              background: "#384c64",
              color: "white",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              borderRadius: "8px",
              height: box.height,
            }}
          >
            <div>{box.name}</div>
          </MasonryChildBox>
        ))}
      </Masonry>
    </div>
  )
}

export const Default: Story = {
  render: (args) => MasonryWithHooks(args),
  args: {},
}
