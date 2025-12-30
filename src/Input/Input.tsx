import classname from "classnames"
import React, { CSSProperties } from "react"
import { last } from "lodash-es"
import { Icon } from "../Icon"
import {
  convertThousandSeparator,
  makeBusinessNumber,
  makePhoneNumber,
} from "./const"
import "./Input.scss"

// type 프로퍼티 설명 ::
// id, pw 는 레이아웃이 구성되어있으며 글자 show/hide 기능이 붙어있다
// password 는 input 타입만 password 가 되는 것
type InputProps = {
  onChange: (e: { id: string | null; value: string | undefined }) => void
  id?: string
  viewType?: "web" | "mobile"
  theme?: "xg" | "smes" | "bems"
  size?: "lg" | "md" | "sm"
  style?: CSSProperties
  type?:
    | "default"
    | "search"
    | "id"
    | "pw"
    | "password"
    | "number"
    | "numberOnly"
    | "decimal"
    | "phone"
    | "businessNumber"
  className?: string
  disabled?: boolean | undefined
  placeholder?: string | undefined
  value?: string | undefined
  label?: string | undefined
  isState?: "default" | "error"
  errorMessage?: string | undefined
  isRequired?: boolean | undefined
  hasStartAdornment?: boolean
  startAdornmentEl?: any
  hasEndAdornment?: boolean
  endAdornmentEl?: any
  hasHandlePwVisible?: boolean
  handleFocus?: boolean
  regExp?: RegExp
  roundPosition?: number
}

export default function Input({
  id,
  viewType = "web",
  theme = "xg",
  size = "lg",
  onChange,
  style,
  type = "default",
  className,
  disabled,
  placeholder = "입력해주세요.",
  value,
  label,
  isState,
  errorMessage,
  isRequired,
  hasStartAdornment,
  startAdornmentEl,
  hasEndAdornment,
  endAdornmentEl,
  hasHandlePwVisible = true,
  handleFocus = false,
  regExp = undefined,
  roundPosition = 2,
  ...rest
}: InputProps) {
  const inputFocus = React.useRef<HTMLInputElement>(null)
  const csStyle: CSSProperties = style || {}

  const [isFocus, setIsFocus] = React.useState<boolean>(false)
  const [inputType, setInputType] = React.useState<string>("text")

  const convertValue = (_value: any) => {
    switch (type) {
      case "number":
        return convertThousandSeparator(
          _value ? String(_value).replace(/[^\d]/g, "") : _value
        )
      case "numberOnly":
        return _value ? String(_value).replace(/[^\d]/g, "") : _value
      case "decimal":
        if (_value && _value !== "-") {
          const _roundPosition = roundPosition || ""
          const roundPositionRegExp = new RegExp(
            "^(-?\\d+)(?:\\.\\d{0," + _roundPosition + "})?$"
          )
          const removeComma = String(_value).replace(/,/g, "")
          if (roundPositionRegExp.test(removeComma)) {
            const convertNumber =
              last(removeComma) === "." || last(removeComma) === "0"
                ? removeComma
                : +removeComma
            return convertNumber === ""
              ? null
              : convertThousandSeparator(convertNumber)
          } else {
            // 정규식에 적합하지 않은 값은 현재값을 되돌려 준다
            return value
          }
        } else {
          return _value
        }
      case "phone":
        return makePhoneNumber(_value)
      case "businessNumber":
        return makeBusinessNumber(_value)
      default:
        if (regExp) {
          if (_value) {
            if (regExp.test(_value)) {
              return _value
            } else {
              // 정규식에 적합하지 않은 값은 현재값을 되돌려 준다
              return value
            }
          } else {
            return _value
          }
        } else {
          return _value
        }
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange({ id: e.target.id || null, value: convertValue(e.target.value) })
  }

  React.useEffect(() => {
    if (type && (type === "pw" || type === "password")) {
      setInputType(type === "pw" ? "password" : type)
    }
  }, [type])

  React.useEffect(() => {
    if (inputFocus && handleFocus) {
      inputFocus.current?.focus()
    }
  }, [handleFocus, inputFocus])

  const isShowClear =
    type !== "search" &&
    isFocus &&
    (value ? value !== "" : false) &&
    "is_show_clear"

  return (
    <div
      className={classname("input_container", viewType, theme, className, size)}
      style={csStyle}
    >
      {label && (
        <span className="input_label">
          {label}&nbsp;
          {isRequired && <span className="required">*</span>}
        </span>
      )}
      <div
        className={classname(
          "input_wrap",
          type,
          isState,
          isFocus && "is_focus",
          disabled && "disabled"
        )}
      >
        <div className="adornment_wrap start">
          {type === "search" && (
            <Icon
              id="search"
              fill={
                value
                  ? value !== "" || isFocus
                    ? "var(--grey-80)"
                    : "var(--grey-40)"
                  : "var(--grey-40)"
              }
              viewType={viewType}
            />
          )}
          {type === "id" && (
            <Icon
              id="person"
              fill={isFocus ? "var(--primary-100)" : "var(--grey-40)"}
              viewType={viewType}
            />
          )}
          {type === "pw" && (
            <Icon
              id="lock"
              fill={isFocus ? "var(--primary-100)" : "var(--grey-40)"}
              viewType={viewType}
            />
          )}
          {hasStartAdornment && startAdornmentEl}
        </div>

        <input
          id={id}
          ref={inputFocus}
          onChange={(e) => handleChange(e)}
          disabled={disabled}
          placeholder={placeholder}
          value={convertValue(value) || ""}
          onFocus={() => setIsFocus(true)}
          onBlur={(e) => {
            setIsFocus(false)
            if (type === "decimal" && value === "-") {
              onChange({ id: e.target.id || null, value: undefined })
            }
          }}
          type={inputType || "text"}
          {...rest}
        />

        <div className="adornment_wrap end">
          {isShowClear && (
            <Icon
              id="closeCircle"
              fill={"var(--grey-30)"}
              style={{ cursor: "pointer" }}
              onClick={(e) => {
                if (inputFocus.current) {
                  const target = inputFocus.current
                  target.value = ""
                  onChange({ id: target.id || null, value: "" })
                }
              }}
              onMouseDown={(e) => {
                e.preventDefault()
              }}
              viewType={viewType}
            />
          )}
          {/* 비밀번호 형식일때 비밀번호 show / hide기능을 기본적으로 가지고 있되, hasHandlePwVisible 옵션으로 그 기능을 끌 수 있다. */}
          {(type === "password" || type === "pw") && hasHandlePwVisible && (
            <Icon
              id={inputType === "password" ? "viewOn" : "viewOff"}
              fill={isFocus ? "var(--grey-80)" : "var(--grey-40)"}
              style={{ cursor: "pointer" }}
              onClick={(e) => {
                setInputType(inputType === "password" ? "text" : "password")
              }}
              onMouseDown={(e) => {
                e.preventDefault()
              }}
              viewType={viewType}
            />
          )}
          {hasEndAdornment && endAdornmentEl}
        </div>
      </div>
      {isState === "error" && errorMessage && (
        <span className="input_label_error">{errorMessage}</span>
      )}
    </div>
  )
}
