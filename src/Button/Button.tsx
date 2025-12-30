import React, { CSSProperties } from "react"
import classname from "classnames"
import "./Button.scss"

export type ButtonProps = {
  id?: string
  viewType?: "web" | "mobile"
  theme?: "xg" | "smes" | "bems"
  type?:
    | "primary"
    | "secondary"
    | "line"
    | "grey"
    | "alert"
    | "user"
    | "tab"
    | "icon"
  size?: "lg" | "md" | "sm"
  children?: any
  onClick?: (e: React.MouseEvent<HTMLElement>) => void
  style?: CSSProperties
  shape?: "square" | "round" | "default"
  className?: string
  disabled?: boolean
  isNoPadding?: boolean
}

export default function Button({
  id,
  viewType = "web",
  theme = "xg",
  type = "primary",
  size = "lg",
  children = "Button",
  onClick = () => {},
  style = {},
  shape = "default",
  className,
  disabled = false,
  isNoPadding,
  ...rest
}: ButtonProps & React.HTMLAttributes<HTMLButtonElement>) {
  // const handleClick = (
  //   e: React.MouseEvent<HTMLButtonElement> | React.TouchEvent<HTMLButtonElement>
  // ) => {
  //   e.preventDefault()
  //   e.stopPropagation()
  //   onClick(id)
  // }

  return (
    <button
      id={id}
      className={classname(
        "button_container",
        viewType || "web",
        theme || "xg",
        type || "primary",
        size || "lg",
        shape || "default",
        isNoPadding && "no_padding",
        className
      )}
      onClick={onClick}
      style={style}
      disabled={disabled}
      type="button"
      {...rest}
    >
      {children}
    </button>
  )
}
