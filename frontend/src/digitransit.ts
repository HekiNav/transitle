import { LngLat, type LngLatLike } from "maplibre-gl"

const DIGITRANSIT_URL = "https://api.digitransit.fi/routing/v2/hsl/gtfs/v1?digitransit-subscription-key=a1e437f79628464c9ea8d542db6f6e94"


export interface DigitransitStop {
    name: string
    locationType: "ENTRANCE" | "STOP" | "STATION"
    desc: string
    platformCode?: string
    code?: string
    gtfsId: string
    lon: number
    lat: number
}

export interface DigitransitRoute {
    gtfsId: string
    shortName?: string
    longName: string
    mode: "AIRPLANE" | "BUS" | "CABLE_CAR" | "CARPOOL" | "COACH" | "FERRY" | "FUNICULAR" | "GONDOLA" | "MONORAIL" | "RAIL" | "SNOW_AND_ICE" | "SUBWAY" | "TAXI" | "TRAM" | "TROLLEYBUS",
    type: number
    isReplacement: boolean
}

export interface DigitransitTrip {
    gtfsId: string,
    directionId: 0 | 1 | null,
    tripGeometry: {
        length: number,
        points: string
    }
}

export type WithDigitransitRoutes<T> = T & {routes: DigitransitRoute[]}
export type WithDigitransitStops<T> = T & {routes: DigitransitStop[]}


const nearbyStopsQuery = `
query NearbyStopsQuery($lat: Float!, $lon: Float!, $radius: Int!) {
  stopsByRadius(lat: $lat, lon: $lon, radius: $radius) {
    edges {
      node {
        stop {
          name
          locationType
          code
          desc
          platformCode
          gtfsId
          lon
          lat
          routes {
            gtfsId
            shortName
            longName
            mode
            type
            isReplacement
          }
        }
      }
    }
  }
}
`
export async function getNearbyStops(position: LngLatLike) {
    const lnglat = LngLat.convert(position)
    const response = await fetch(DIGITRANSIT_URL, {
        body: JSON.stringify({
            query: nearbyStopsQuery,
            variables: {
                lat: lnglat.lat,
                lon: lnglat.lng,
                radius: 2000
            }
        }),
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        }
    })
    return await response.json() as { data: { stopsByRadius: { edges: { node: {stop: WithDigitransitRoutes<DigitransitStop> } }[] } } }
}


export function getRouteColor(type: number) {
    switch (type) {
        case 109:
            return "#8C4799"
        case 701:
        case 704:
        case 700:
        case 715:
        case 3:
            return "#007AC9"
        case 702:
            return "#FF6319"
        case 714:
            return "#007AC9"
        case 900:
            return "#007E79"
        case 0:
            return "#00985F"
        case 1:
            return "#FF6319"
        case 4:
        case 1008:
            return "#00B9E4"
        default:
            console.log("Unknown route type", type)
            return "#666666"
    }
}