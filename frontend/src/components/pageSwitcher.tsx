"use client"
import { faChevronLeft, faChevronRight } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useRouter, useSearchParams } from "vinext/shims/navigation";

export default function PageSwitcher({nextPageAvailable = true, previousPageAvailable}: {nextPageAvailable?: boolean, previousPageAvailable?: boolean}) {
    const params = useSearchParams()
    const page = Number(params.get("page") || 1)
    const router = useRouter()
    return <div className="rounded-full border-1 border-80 mx-auto w-min flex flex-row text-8">
        <button disabled={previousPageAvailable === undefined ? page <= 1 : !previousPageAvailable} onClick={() => router.replace(`./?page=${page-1}`)} className="py-2 px-2 text-80 disabled:text-40 cursor-pointer disabled:cursor-not-allowed">
            <FontAwesomeIcon icon={faChevronLeft}></FontAwesomeIcon>
        </button>
        <button className="p-2 font-round text-xl aspect-square w-full font-medium text-blue">{page}</button>
        <button disabled={!nextPageAvailable} onClick={() => router.replace(`./?page=${page+1}`)} className="py-2 px-2 text-80 disabled:text-40 cursor-pointer disabled:cursor-not-allowed">
            <FontAwesomeIcon icon={faChevronRight}></FontAwesomeIcon>
        </button>
    </div>
}