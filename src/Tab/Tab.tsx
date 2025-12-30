import React, { CSSProperties } from "react"
import classname from "classnames"
import { map } from "lodash-es"
import { Button } from "../Button"
import "./Tab.scss"

type ItemProps = { name: string; id: any; [key: string]: any }
type TabProps = {
  id?: string
  viewType?: "web" | "mobile"
  theme?: "xg" | "smes" | "bems"
  size?: "lg" | "md" | "sm"
  style?: CSSProperties
  className?: string
  type: "default" | "white"
  onChange: (id: string) => void
  selectedTabId: string | number
  disabled: boolean
  data: ItemProps[]
  isFitTab: boolean
}

export default function Tab({
  id,
  viewType = "web",
  theme = "xg",
  size = "md",
  style,
  className,
  type = "default",
  onChange,
  selectedTabId,
  disabled = false,
  data,
  isFitTab = false,
}: TabProps) {
  const csStyle: CSSProperties = style || {}

  const [activeTab, setActiveTab] = React.useState<any>(null)

  React.useEffect(() => {
    setActiveTab(selectedTabId)
  }, [selectedTabId])

  return (
    <div
      id={id}
      className={classname(
        "tab_container",
        isFitTab && "is_fit",
        viewType,
        theme,
        size,
        className,
        type
      )}
      style={csStyle}
    >
      {map(data, (item, index) => {
        return (
          <Button
            id={item.id}
            onClick={() => onChange(item.id)}
            key={index}
            type="tab"
            size={size}
            theme={theme}
            className={classname(
              String(item.id) === String(activeTab) && "selected"
            )}
            disabled={disabled}
            viewType={viewType}
          >
            {item.name}
          </Button>
        )
      })}
    </div>
  )
}
