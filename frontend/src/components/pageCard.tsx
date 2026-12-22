import Card from "./card";

export default function PageCard(props: Parameters<typeof Card>[0]) {
    const { children, className, ...otherProps } = props
    return <Card {...otherProps} className={`w-8/10 max-w-160 mx-auto rounded-3xl my-8 md:my-16 ${className}`}>
        <div className=" p-8 md:px-16 md:py-14">
            {children}
        </div>
    </Card>
}