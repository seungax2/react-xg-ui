import React, { CSSProperties, ReactElement } from "react"
import classname from "classnames"
import { Icon } from "../Icon"
import "./Checkbox.scss"

type CheckboxProps = {
  id: string
  viewType?: "web" | "mobile"
  theme?: "xg" | "smes" | "bems"
  style?: CSSProperties
  size?: "lg" | "md" | "sm"
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void
  className?: string
  disabled?: boolean | undefined
  children?: ReactElement | string | number
  fillCheckOn?: string
  fillCheckOff?: string
  checked?: boolean | undefined
  defaultChecked?: boolean | undefined
  reverse?: boolean | undefined
  onClick?: (e: any) => void
}

export default function Checkbox({
  id,
  viewType = "web",
  theme = "xg",
  onChange = () => {},
  style,
  size = "md",
  className,
  disabled,
  children,
  fillCheckOn,
  fillCheckOff,
  checked = false,
  defaultChecked = false,
  reverse = false,
  onClick,
}: CheckboxProps) {
  const csStyle: CSSProperties = style || {}

  const renderCheckbox = () => {
    let iconSize = 20
    switch (size) {
      case "lg":
        iconSize = 24
        break
      case "md":
        iconSize = 20
        break
      default:
        iconSize = 20
        break
    }

    return (
      <label
        htmlFor={id}
        className={classname("checkbox_label", reverse && "is_reverse")}
        onClick={(e) => onClick && onClick(e)}
      >
        <Icon
          id="checkOff"
          className="check_off"
          fill={fillCheckOff || "var(--grey-40)"}
          width={iconSize}
          height={iconSize}
          viewType={viewType}
        />
        <Icon
          id="checkOn"
          className="check_on"
          fill={fillCheckOn || "var(--primary-100)"}
          width={iconSize}
          height={iconSize}
          viewType={viewType}
        />
        {children && <span>{children}</span>}
      </label>
    )
  }
  return (
    <div
      className={classname(
        "checkbox_container",
        viewType,
        theme,
        className,
        size
      )}
      style={csStyle}
    >
      {defaultChecked ? (
        <input
          type="checkbox"
          id={id}
          onChange={onChange}
          disabled={disabled}
          defaultChecked={defaultChecked}
        />
      ) : (
        <input
          type="checkbox"
          id={id}
          onChange={onChange}
          disabled={disabled}
          checked={checked}
        />
      )}

      {renderCheckbox()}
    </div>
  )
}
