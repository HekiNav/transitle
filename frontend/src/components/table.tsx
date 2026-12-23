"use client"
import { faCaretDown, faCaretUp } from "@fortawesome/free-solid-svg-icons"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { type ReactNode, useState } from "react"

export interface HeaderCell { content: ReactNode, sortable?: boolean }

export interface BodyCell { sortKey?: number | string | null, content: ReactNode }

export default function Table<T extends string>({ header, rows, sort = false, limit, index = false }: { header: Record<T, HeaderCell>, rows: Record<T, BodyCell>[], sort?: boolean | "asc" | "desc", limit?: number, index?: boolean }) {
    const [sorted, setSorted] = useState<[T, "asc" | "desc"] | null>(null)
    return <table>
        <thead>
            <tr>{index && <td></td>}{(Object.entries(header) as [T, HeaderCell][]).map(([id, { content, sortable = true }], i) => <td key={i} onClick={() => {
                if (sort === false || !sortable) return
                if (sorted && sorted[0] == id) setSorted([id, sort === true ? (sorted[1] == "asc" ? "desc" : "asc") : sort])
                else setSorted([id, sort === true ? "desc" : sort])
            }}
                className={`text-40 font-medium font-narrow ${sortable && sort ? "cursor-pointer" : ""}`}>
                {content} {sorted && sorted[0] === id && <FontAwesomeIcon icon={sorted[1] === "asc" ? faCaretUp : faCaretDown}></FontAwesomeIcon>}
            </td>)}</tr>
        </thead>
        <tbody>
            {rows.sort((a, b) => {
                function sortKey(a: Record<T, BodyCell>, sorted: [T, "asc" | "desc"]) {
                    const x = a[sorted[0]]
                    return x.sortKey === undefined ? x.content : x.sortKey
                }
                if (!sorted) return 0
                else if (sorted[1] == "asc") return Number(sortKey(a, sorted)) - Number(sortKey(b, sorted))
                else return Number(sortKey(b, sorted)) - Number(sortKey(a, sorted))
            }).slice(0, limit || rows.length).map((r, i) => <tr key={i}>
                {index && <td className="text-blue font-narrow">
                    {i+1}
                </td>}
                {(Object.entries(r) as [T, BodyCell][]).map(([id, { content }], j) => <td key={j} data-id={id}>
                    {content === null ? "-" : content}
                </td>)}
            </tr>)}
        </tbody>
    </table>
}