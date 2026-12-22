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
                distance: 2000
            }
        })
    })
    return await response.json() as { data: { stopsByRadius: { edges: { node: DigitransitStop }[] } } }
}