import React from "react"
import type { StoryObj } from "@storybook/react"
import List from "./List"
import { filter, map, range, slice } from "lodash-es"
import { Input } from "../Input"

const meta = {
  title: "component/List/List",
  parameters: {
    componentSubtitle: "서버사이드 스크롤 페이징 리스트를 위한 컴포넌트",
  },
  tags: ["autodocs"],
  argTypes: {
    isReset: {
      description: "데이터 재조회 (0 page부터)",
    },
    isRerenderBody: {
      description: "데이터 조회 없이 body만 다시 render",
    },
    rerenderCallback: {
      description: "isRerenderBody 로 rerender 후 실행될 callback 함수",
    },
  },
  component: List,
}

export default meta
type Story = StoryObj<typeof List>
type ResponseProps = {
  [key: string]: any
}
type ServersideFnProps = {
  limit: number
  page: number
  add?: number
  [key: string]: any
}

const optionTestData = map(range(0, 50, 1), (id) => {
  return {
    value: id,
    name: `option ${id}`,
  }
})

const ListWithHooks = (args: any) => {
  const [searchText, setSearchText] = React.useState(
    args.noDataView ? "검색어" : ""
  )
  const [isReset, setIsReset] = React.useState(false)

  const getSelectData = ({
    page,
    limit,
    add = 0,
    searchTextData,
  }: ServersideFnProps) => {
    const startIndex = page * limit
    const endIndex = startIndex + (limit + add)

    const filterData = filter(
      optionTestData,
      (item) => !!(item?.name.indexOf(searchTextData?.name || "") > -1)
    )

    return new Promise<ResponseProps>(function (resolve, reject) {
      isReset && setIsReset(false)
      const data = slice(filterData, startIndex, endIndex)
      resolve({
        total: filterData.length,
        testList: data,
      })
    })
  }

  const renderItem = (item: ResponseProps) => {
    return (
      <div
        style={{
          height: "52px",
          padding: "4px",
        }}
      >
        <span
          style={{
            background: "rgba(247, 243, 255, 1)",
            width: "100%",
            height: "100%",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            borderRadius: "8px",
          }}
        >
          {item.name}
        </span>
      </div>
    )
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
      {args.hasSearchData && (
        <Input
          size="md"
          value={searchText}
          onChange={({ value }) => setSearchText(value || "")}
          style={{ flexGrow: 1 }}
          placeholder="검색어를 입력해주세요."
        />
      )}

      <div
        style={{
          height: 52 * 5 + "px",
          border: "1px solid var(--grey-10)",
          borderRadius: "8px",
        }}
      >
        <List
          {...args}
          isInit={true}
          isReset={isReset}
          primaryKey="value"
          totalKey={"total"}
          dataKey={"testList"}
          serverSideFn={getSelectData}
          itemHeight={52}
          searchData={{ name: searchText }}
          renderItem={(item) => {
            return renderItem(item)
          }}
          maxRow={5}
        />
      </div>
    </div>
  )
}

export const Default: Story = {
  render: (args) => ListWithHooks(args),
  args: {},
}

export const Search: Story = {
  render: (args) => ListWithHooks(args),
  args: {
    hasSearchData: true,
    searchDataObjectName: "searchTextData",
  },
}

export const CustomNoDataView: Story = {
  render: (args) => ListWithHooks(args),
  args: {
    hasSearchData: true,
    searchDataObjectName: "searchTextData",
    noDataView: <div>NO DATA</div>,
  },
}
