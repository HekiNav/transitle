import { HTMLProps, PropsWithChildren, ReactNode } from "react";

export default function Input(props: HTMLProps<HTMLInputElement> & { id: string, label?: ReactNode }) {
    const { children, className, label, ...otherProps } = props
    return <div className="flex flex-col">
        {label && <label htmlFor={otherProps.id} className="text-sm font-narrow font-medium mb-1">{label}</label>}
        <input className={`focus:outline-3 outline-blue font-round border-1 font-1 rounded p-2 border-30 accent-blue ${className}`} {...otherProps} />
    </div>
}