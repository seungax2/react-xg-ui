import React, { CSSProperties, ReactElement } from "react"
import classname from "classnames"
import { map } from "lodash-es"
import { Button } from "../Button"
import { Icon } from "../Icon"
import { common } from "../locale/resouces"

import "./Modal.scss"

type ButtonProps = "confirm" | "reset" | "cancel" | ReactElement
type ModalProps = {
  viewType?: "web" | "mobile"
  theme?: "xg" | "smes" | "bems"
  type?: "modal" | "paper"
  style?: CSSProperties
  isShow?: boolean
  isShowDimm?: boolean
  dimmBackground?: string | undefined
  buttonList?: any[]
  confirm?: () => void
  close?: () => void
  reset?: () => void
  children?: ReactElement
  title?: string
  className?: string
  isShowCloseIcon?: boolean
  customButtonEl?: ReactElement | null
  locale?: "ko" | "en"
  isBlank?: false
}

export default function Modal({
  viewType = "web",
  theme = "xg",
  type = "modal",
  style,
  isShow = false,
  isShowDimm,
  dimmBackground,
  buttonList = ["confirm"],
  confirm,
  close,
  reset,
  children,
  title,
  className,
  isShowCloseIcon = false,
  customButtonEl = null,
  locale = "ko",
  isBlank = false,
}: ModalProps) {
  const csStyle: CSSProperties = style || {}

  React.useEffect(() => {
    if (isShowDimm) {
      const dimmElement = document.getElementById("modalDimm")
      const layer = dimmElement?.dataset.layer || -1
      if (isShow) {
        if (!dimmElement) {
          const dimm = document.createElement("div")
          dimm.id = "modalDimm"
          dimm.classList.add("dimm")
          dimm.classList.add(theme || "")
          dimm.classList.add(viewType || "")
          dimm.style.backgroundColor = dimmBackground || "var(--dimm-layer)"
          dimm.dataset.layer = "0"

          document.body.append(dimm)
          document.body.style.overflow = "hidden"
        } else {
          dimmElement.dataset.layer = String(+layer + 1)
          dimmElement.style.display = "block"
          document.body.style.overflow = "hidden"
        }
      } else {
        if (dimmElement) {
          if (+layer < 1) {
            dimmElement.style.display = "none"
            document.body.style.overflow = "auto"
            dimmElement.dataset.layer = "-1"
          } else {
            dimmElement.dataset.layer = String(+layer - 1)
          }
        }
      }
    }
  }, [isShow, viewType])

  const renderButtonWrap = () => {
    return (
      <div
        className={classname("buttons_wrap", customButtonEl && "has_custom_el")}
      >
        <div>{customButtonEl}</div>
        {map(buttonList, (button: ButtonProps, index) => {
          switch (button) {
            case "confirm":
              return (
                <Button
                  theme={theme}
                  size="md"
                  key={index}
                  style={{ width: "92px" }}
                  onClick={confirm || close}
                  viewType={viewType}
                >
                  {common["ok"][locale || "ko"]}
                </Button>
              )

            case "cancel":
              return (
                <Button
                  theme={theme}
                  size="md"
                  type="grey"
                  key={index}
                  style={{ width: "92px", fontWeight: 400 }}
                  onClick={close}
                  viewType={viewType}
                >
                  {common["cancel"][locale || "ko"]}
                </Button>
              )

            case "reset":
              return (
                <Button
                  theme={theme}
                  size="md"
                  type="grey"
                  key={index}
                  style={{ width: "92px", fontWeight: 400 }}
                  onClick={reset}
                  viewType={viewType}
                >
                  {common["reset"][locale || "ko"]}
                </Button>
              )

            default:
              return <span key={index}>{button}</span>
          }
        })}
      </div>
    )
  }

  return (
    <div
      className={classname(
        "modal_container",
        theme,
        type,
        className,
        isShow && "open",
        viewType
      )}
      style={csStyle}
    >
      {isBlank ? (
        children
      ) : (
        <>
          <div className="header_wrap">
            <span className="title">{title}</span>
            {isShowCloseIcon && (
              <Icon
                viewType={viewType}
                onClick={close}
                id="close24"
                viewBox="0 0 24 24"
                width={24}
                height={24}
                style={{ cursor: "pointer" }}
              ></Icon>
            )}
          </div>
          {children}
          {renderButtonWrap()}
        </>
      )}
    </div>
  )
}
