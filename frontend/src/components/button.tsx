import type { HTMLProps, PropsWithChildren } from "react";

export default function Button(props: PropsWithChildren & HTMLProps<HTMLButtonElement> & {slim?: boolean, loading?: boolean}) {
    const {children, slim, type, loading, className, disabled ,...otherProps} = props
    return <button disabled={loading || disabled} type={type as "button" | "submit" | "reset"} {...otherProps} className={`font-round font-medium min-w-40 text-xl text-white rounded-full cursor-pointer ${loading || disabled ? "bg-lightblue" : "bg-blue"} ${slim ? "py-1 px-4" : "py-2 px-4"} ${className}`}>
        {loading ? <span className="flex items-center justify-center h-8"><span className="loader"></span></span> : children}
    </button>
}