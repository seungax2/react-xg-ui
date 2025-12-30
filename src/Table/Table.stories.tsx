import React from "react"
import type { StoryObj, Meta } from "@storybook/react"
import Table from "./Table"

import { map, range, random, slice, indexOf, filter } from "lodash-es"

const meta = {
  title: "component/Table",
  parameters: {
    layout: "centered",
  },
  // tags: ["autodocs"],
  argTypes: {
    primaryKey: {
      description: "데이터 로우의 Id가 되는값",
    },
    clickRow: {
      description:
        "로우를 클릭했을때 이벤트, 기본적으로 로우 Id값을 리턴하지만 isReturnTotalRowData `true` 일때는 전체 로우데이터를 리턴",
    },
    maxRow: {
      description: "테이블 로우 개수",
    },
    pageGroupSize: {
      description: "버튼형 페이징일때 페이지그룹 사이즈",
    },
    serverSideFn: {
      description: "isServerSide `true` 일때 필수값",
      table: {
        type: {
          summary: "(pagingData) => Promise<ResponseProps>",
        },
      },
    },
    isReset: {
      description:
        "테이블 리셋여부 (서버사이드일 경우 데이터 재조회하며 재조회 후 serverSideFn 에서 false로 변경해주어야 합니다.)",
    },
    isShowNodata: {
      description: "데이터없을때의 레이아웃 보여줄지 여부 (기본 레이아웃 있음)",
    },
    noDataView: {
      description: "데이터없을때 레이아웃 커스텀",
    },
    isReturnTotalRowData: {
      description: "`true` clickRow 시 해당 로우데이터 전체를 리턴",
    },
    isFitHeight: {
      description: "데이터 개수에 따라 테이블 높이를 변경한다",
    },
    dataKey: {
      description: "isServerSide `true` 일때 데이터의 변수명",
    },
    totalKey: {
      description:
        "isServerSide `true` 일때 전체 데이터 개수의 변수명<br/>(조회한페이지의 데이터 개수가 아닌 전체데이터, 전체 페이지수를 계산하는데 사용)",
    },
    hasGroupHeader: {
      description:
        "헤더 총 로우 수<br/>`0 이상` 일때 그룹핑된 헤더가 있음<br/>**<span style='color:red'>주의: 고정 컬럼과 동시 사용 불가</span>**",
    },
    isScrollX: {
      description:
        "isScrollX `true` 일때 가로 스크롤 표시<br/>(헤더에 isFixed:`true` 인 컬럼은 고정되어 스크롤 된다)<br/>**<span style='color:red'>주의: 고정 컬럼은 `hasGroupHeader` 와 동시 사용 불가</span>**",
    },
    scrollXColumnMinWidth: {
      description: "isScrollX `true` 일때 사용할 컬럼 기본 넓이값",
    },
  },
  component: Table,
}

export default meta
type Story = StoryObj<typeof Table>
type SearchProps = {
  filterData: {
    sortData: object | null
    searchTextData: object | null
    dateData: object | null
  } | null
  limit: number
  page: number
  add?: number
}

const TableWithHooks = (args: any) => {
  return (
    <div
      style={{
        minWidth: "800px",
        background: "rgba(240, 245, 249, 1)",
        padding: "16px",
        borderRadius: "16px",
      }}
    >
      <Table
        {...args}
        maxRow={args.maxRow || 5}
        primaryKey={"id"}
        headers={[
          { key: "id", title: "ID", isDisabled: true },
          { key: "name", title: "이름", filterType: "none" },
          {
            key: "phoneNum",
            title: "휴대폰번호",
            filterType: "none",
            align: "right",
          },
          { key: "roleNm", title: "유형", filterType: "none" },
        ]}
        clickRow={(rowId) => alert(`row click id : ${rowId}`)}
        {...(!args.data && {
          data: map(range(0, 5, 1), (id) => ({
            id: String(id),
            name: `user_${id}`,
            phoneNum: `010-${id}`,
            roleNm: ["유저", "관리자"][random(1)],
          })),
        })}
      />
    </div>
  )
}

const CheckTableWithHooks = (args: any) => {
  const [checkedIdList, setCheckedIdList] = React.useState<any[]>(["1", "3"])

  return (
    <div
      style={{
        minWidth: "800px",
        background: "rgba(240, 245, 249, 1)",
        padding: "16px",
        borderRadius: "16px",
      }}
    >
      <Table
        {...args}
        maxRow={5}
        primaryKey={"id"}
        checkedIdList={checkedIdList}
        clickRow={(rowId) =>
          setCheckedIdList((state) => {
            if (indexOf(state, rowId) > -1) {
              return filter([...state], (id) => id !== rowId)
            } else {
              return [...state].concat(rowId)
            }
          })
        }
      />
    </div>
  )
}

const CustomTableWithHooks = (args: any) => {
  return (
    <div
      style={{
        minWidth: "800px",
        background: "rgba(240, 245, 249, 1)",
        padding: "16px",
        borderRadius: "16px",
      }}
    >
      <Table {...args} isShowNodata />
    </div>
  )
}

const PagingTableWithHooks = (args: any) => {
  return (
    <div
      style={{
        minWidth: "800px",
        background: "rgba(240, 245, 249, 1)",
        padding: "16px",
        borderRadius: "16px",
      }}
    >
      <Table
        {...args}
        maxRow={10}
        primaryKey={"id"}
        hasSearch={true}
        isShowNodata={true}
        headers={[
          { key: "id", title: "ID", isDisabled: true },
          { key: "name", title: "이름", filterType: "none" },
          {
            key: "roleNm",
            title: "유형",
            filterType: "select",
            filterOptions: [
              { name: "유저", value: 0 },
              { name: "관리자", value: 1 },
            ],
            searchKey: "role",
          },
          {
            key: "phoneNum",
            title: "휴대폰번호",
            filterPlaceholder: `- 없이 검색어 입력`,
            filterConvertFn: (value: any) =>
              value.replace(/[^\d]/g, "").replace(/\-/g, ""),
          },
        ]}
        data={map(range(50, 0, -1), (id) => {
          const role = random(1)
          return {
            id: String(id),
            name: `user_${id}`,
            roleNm: ["유저", "관리자"][role],
            role: String(role),
            phoneNum: {
              value: `010${id}`,
              color: "red",
            },
          }
        })}
      />
    </div>
  )
}

const FixedColumnTableWithHooks = (args: any) => {
  return (
    <div
      style={{
        width: "600px",
        background: "rgba(240, 245, 249, 1)",
        padding: "16px",
        borderRadius: "16px",
      }}
    >
      <Table
        {...args}
        isScrollX={true}
        maxRow={10}
        primaryKey={"id"}
        hasSearch={true}
        isShowNodata={true}
        headers={[
          { key: "id", title: "ID", isDisabled: true },
          {
            key: "roleNm",
            title: "유형",
            filterType: "select",
            filterOptions: [
              { name: "유저", value: 0 },
              { name: "관리자", value: 1 },
            ],
            searchKey: "role",
          },
          {
            key: "name",
            title: "이름",
            filterType: "none",
            isFixed: true,
          },
          {
            key: "phoneNum",
            title: "휴대폰번호",
            filterPlaceholder: `- 없이 검색어 입력`,
            filterConvertFn: (value: any) =>
              value.replace(/[^\d]/g, "").replace(/\-/g, ""),
          },
          { key: "agency", title: "통신사", filterType: "none" },
          {
            key: "renderDate",
            title: "가입일",
            filterType: "none",
            width: 200,
          },
        ]}
        data={map(range(50, 0, -1), (id) => {
          const role = random(1)
          const date = new Date()
          return {
            id: String(id),
            name: `user_${id}`,
            roleNm: ["유저", "관리자"][role],
            role: String(role),
            phoneNum: {
              value: `010${id}0101011011`,
              color: "red",
            },
            renderDate: `${date.getFullYear()}.${
              date.getMonth() + 1
            }.${date.getDate()} ${date.getHours()}:${date.getMinutes()}`,
            date,
            index: id,
            agency: ["LG", "SKT"][role],
          }
        })}
      />
    </div>
  )
}

const SSPagingTableWithHooks = (args: any) => {
  const userData = map(range(100, 0, -1), (id) => {
    const role = random(1)
    return {
      id: String(id),
      name: `user_${id}`,
      roleNm: ["유저", "관리자"][role],
      role: String(role),
      phoneNum: {
        value: `010${id}`,
        color: "red",
      },
    }
  })

  const getTableData = ({ page, limit, filterData, add = 0 }: SearchProps) => {
    const startIndex = (page - 1) * limit
    const endIndex = startIndex + (limit + add)
    return new Promise(function (resolve, reject) {
      const data = slice(userData, startIndex, endIndex)
      resolve({
        total: userData.length,
        userList: data,
      })
    })
  }

  return (
    <div
      style={{
        minWidth: "800px",
        background: "rgba(240, 245, 249, 1)",
        padding: "16px",
        borderRadius: "16px",
      }}
    >
      <Table
        {...args}
        maxRow={10}
        primaryKey={"id"}
        hasSearch={true}
        isShowNodata={true}
        headers={[
          { key: "id", title: "ID", isDisabled: true },
          { key: "name", title: "이름", filterType: "none" },
          {
            key: "roleNm",
            title: "유형",
            filterType: "select",
            filterOptions: [
              { name: "유저", value: 0 },
              { name: "관리자", value: 1 },
            ],
            searchKey: "role",
          },
          {
            key: "phoneNum",
            title: "휴대폰번호",
            filterPlaceholder: `- 없이 검색어 입력`,
            filterConvertFn: (value: any) =>
              value.replace(/[^\d]/g, "").replace(/\-/g, ""),
          },
        ]}
        // server side
        isServerSide={true}
        serverSideFn={getTableData}
        dataKey={"userList"}
      />
    </div>
  )
}

export const Default: Story = {
  render: (args) => TableWithHooks(args),
  args: {},
}

export const CustomRowStyleArray: Story = {
  render: (args) => TableWithHooks(args),
  args: {
    customRowIdList: ["1", "3"],
    customRowStyle: { borderBottom: "1px solid red" },
  },
}
export const CustomRowStyleObject: Story = {
  render: (args) => TableWithHooks(args),
  args: {
    customRowIdList: { "1": "red", "2": "pink", "3": "blue" },
    customRowStyle: {
      red: { background: "red" },
      pink: { background: "pink" },
      blue: { background: "blue", "--td-color": "#ffffff" },
    },
  },
}

export const CustomData: Story = {
  render: (args) => TableWithHooks(args),
  args: {
    maxRow: 3,
    data: map(range(0, 3, 1), (id) => {
      return {
        id: String(id),
        name: `안녕${id}`,
        roleNm: {
          value: <span>{["유저", "관리자"][random(1)]}</span>,
        },
        phoneNum: {
          value: `010-${id}`,
          color: "red",
        },
      }
    }),
  },
}

export const CheckedRows: Story = {
  render: (args) => CheckTableWithHooks(args),
  args: {
    headers: [
      {
        key: "checkbox",
        title: "",
        filterType: "none",
        width: 65,
      },
      { key: "id", title: "ID", isDisabled: true },
      { key: "name", title: "이름", filterType: "none" },
      { key: "phoneNum", title: "휴대폰번호", filterType: "none" },
    ],
    data: map(range(0, 5, 1), (id) => ({
      id: String(id),
      name: `user_${id}`,
      phoneNum: `010-${id}`,
    })),
  },
}

export const SearchTable: Story = {
  render: (args) => CustomTableWithHooks(args),
  args: {
    primaryKey: "id",
    hasSearch: true,
    headers: [
      { key: "id", title: "ID", isDisabled: true },
      { key: "index", title: "index", filterType: "sort", width: 100 },
      { key: "name", title: "이름" },
      {
        key: "roleNm",
        title: "유형",
        filterType: "select",
        filterOptions: [
          { name: "유저", value: 0 },
          { name: "관리자", value: 1 },
        ],
        searchKey: "role",
      },
      {
        key: "phoneNum",
        title: "휴대폰번호",
        filterPlaceholder: `- 없이 검색어 입력`,
        filterConvertFn: (value: any) =>
          value.replace(/[^\d]/g, "").replace(/\-/g, ""),
      },
      {
        key: "renderDate",
        title: "가입일",
        filterType: "date",
        searchKey: "date",
        dateFormat: "day",
      },
    ],
    data: map(range(10, 0, -1), (id) => {
      const role = random(1)
      const date = new Date()
      return {
        id: String(id),
        name: `user_${id}`,
        roleNm: ["유저", "관리자"][role],
        role: String(role),
        phoneNum: {
          value: `010${id}`,
          color: "red",
        },
        renderDate: `${date.getFullYear()}.${
          date.getMonth() + 1
        }.${date.getDate()} ${date.getHours()}:${date.getMinutes()}`,
        date,
        index: id,
      }
    }),
  },
}

export const GroupHeaderTable: Story = {
  render: (args) => CustomTableWithHooks(args),
  args: {
    primaryKey: "id",
    hasSearch: true,
    hasGroupHeader: 2,
    headers: [
      { key: "id", title: "ID", isDisabled: true },
      { key: "index", title: "index", filterType: "sort", width: 100 },
      { key: "name", title: "이름" },
      {
        key: "group",
        title: "상세정보",
        children: [
          { key: "roleNm", title: "유형" },
          {
            title: "휴대폰번호",
            key: "phoneGroup",
            children: [
              { key: "agency", title: "통신사" },
              { key: "phoneNum", title: "번호" },
            ],
          },
        ],
      },
      { key: "renderDate", title: "가입일", filterType: "none" },
    ],
    data: map(range(10, 0, -1), (id) => {
      const role = random(1)
      const date = new Date()
      return {
        id: String(id),
        name: `user_${id}`,
        roleNm: ["유저", "관리자"][role],
        role: String(role),
        phoneNum: {
          value: `010${id}`,
          color: "red",
        },
        renderDate: `${date.getFullYear()}.${
          date.getMonth() + 1
        }.${date.getDate()} ${date.getHours()}:${date.getMinutes()}`,
        date,
        index: id,
        agency: ["LG", "SKT"][role],
      }
    }),
  },
}

export const FixedColumnTable: Story = {
  render: (args) => FixedColumnTableWithHooks(args),
  args: {
    hasPagination: true,
  },
}

export const PagingTableButton: Story = {
  render: (args) => PagingTableWithHooks(args),
  args: {
    pageGroupSize: 3,
    hasPagination: true,
  },
}

export const PagingTableScroll: Story = {
  render: (args) => PagingTableWithHooks(args),
  args: {
    pageGroupSize: 3,
    hasPagination: false,
  },
}

export const ServerSidePagingTableButton: Story = {
  render: (args) => SSPagingTableWithHooks(args),
  args: {
    hasPagination: true,
  },
}

export const ServerSidePagingTableScroll: Story = {
  render: (args) => SSPagingTableWithHooks(args),
  args: {
    hasPagination: false,
  },
}
