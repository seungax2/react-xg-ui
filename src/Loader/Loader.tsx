import classname from "classnames"
import React, { CSSProperties } from "react"

import "./Loader.scss"

type InputProps = {
  viewType?: "web" | "mobile"
  theme?: "xg" | "smes" | "bems"
  size?: "lg" | "md" | "sm"
  style?: CSSProperties
  className?: string
}

export default function Loader({
  viewType = "web",
  theme = "xg",
  size = "sm",
  style,
  className,
}: InputProps) {
  const csStyle: CSSProperties = style || {}
  return (
    <div
      className={classname(
        "loader_container",
        viewType,
        theme,
        className,
        size
      )}
      style={csStyle}
    >
      <span className="loader"></span>
    </div>
  )
}
