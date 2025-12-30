import React, { CSSProperties, InputHTMLAttributes, ReactElement } from "react"
import classname from "classnames"
import "./Switch.scss"

type CheckboxProps = {
  id: string
  viewType?: "web" | "mobile"
  theme?: "xg" | "smes" | "bems"
  style?: CSSProperties
  size?: "lg" | "md" | "sm"
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  className?: string
  disabled?: boolean | undefined
  checked?: boolean | undefined
  defaultChecked?: boolean | undefined
}

export default function Switch({
  id,
  viewType = "web",
  theme = "xg",
  onChange = () => {},
  style,
  size = "md",
  className,
  checked = false,
  defaultChecked,
  disabled,
}: CheckboxProps) {
  const csStyle: CSSProperties = style || {}

  const renderToggle = React.useMemo(() => {
    return (
      <>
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

        <label htmlFor={id}></label>
      </>
    )
  }, [checked, id, onChange, disabled])

  return (
    <div
      className={classname(
        "switch_container",
        viewType,
        theme,
        className,
        size
      )}
      style={csStyle}
    >
      {renderToggle}
    </div>
  )
}
