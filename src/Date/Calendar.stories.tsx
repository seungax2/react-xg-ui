import type { StoryObj } from "@storybook/react"
import Calendar from "./Calendar"
import { map, range, random } from "lodash-es"

const randomColor = [
  "#FFEFEF",
  "#D6F9EA",
  "#FFC942",
  "#FFF7DC",
  "rgba(214, 249, 234, 1)",
]

const meta = {
  title: "component/Date/Calendar",
  parameters: {},
  tags: ["autodocs"],
  argTypes: {
    onDragEnd: {
      description: "날짜 드래그 이벤트 종료 후 콜백함수",
      table: {
        type: {
          summary: "(({start: Date, end: Date}) => void)",
        },
      },
    },
    selectedDateList: {
      description:
        "사용자가 직접 지정한 날짜 리스트 (스타일로만 표시, 이벤트 없음)",
    },
  },
  component: Calendar,
}

export default meta
type Story = StoryObj<typeof Calendar>
type ResponseProps = {
  data: any
  [key: string]: any
}

const getEventData = (month: Date) => {
  return new Promise<ResponseProps>(function (resolve, reject) {
    resolve({
      data: map(range(10, 0, -1), (id) => {
        return {
          color: randomColor[random(0, 8)],
          name: "event" + id,
          date: new Date(
            new Date(new Date().setMonth(month.getMonth())).setDate(
              random(1, 28)
            )
          ),
        }
      }),
    })
  })
}

export const Default: Story = {
  args: {
    onClickEvent: (id) => {
      alert(`click event id : ${id}`)
    },
    onDoubleClickDate: (date) => {
      alert(`double click on day : ${date}`)
    },
    event: map(range(10, 0, -1), (id) => {
      return {
        color: randomColor[random(0, 8)],
        name: "event" + id,
        date: new Date(new Date().setDate(random(1, 28))),
      }
    }),
    onDragEnd: undefined,
  },
}

export const ServersideEvent: Story = {
  args: {
    onClickEvent: (id) => {
      alert(`click event id : ${id}`)
    },
    onDoubleClickDate: (date) => {
      alert(`double click on day : ${date}`)
    },
    getEventDataFn: (month) => getEventData(month),
    onDragEnd: undefined,
  },
}

export const DragDay: Story = {
  args: {
    onDragEnd: (date) => {
      alert(`start : ${date.start}\nend : ${date.end}`)
    },
  },
}

export const SetSelectedDay: Story = {
  args: {
    selectedDateList: [
      new Date(new Date().setDate(3)),
      new Date(new Date().setDate(4)),
    ],
  },
}
