import { Suspense, use, useState } from 'react'
import * as GeoJSON from 'geojson'

const API_URL = "https://transitle-api.hekinav.dev"

function App() {
  const [playedToday, setPlayedToday] = useState<boolean>(!!localStorage.getItem("played"))
  return (
    <main className="bg-white px-6 py-10 md:w-250 md:max-w-8/10 mx-auto shadow-lg overflow-y-scroll">
      <section className="flex flex-col gap-8 px-4 md:px-12">
        {
          playedToday && <>
            You already played
          </>
        }
        {!playedToday &&
          <Suspense fallback={<>Loading</>}>
            <Play></Play>
          </Suspense>
        }
      </section>
    </main>
  )
}

function Play() {
  const data: GeoJSON.FeatureCollection = use(pointsPromise)
  return <>
    {data.features[0].properties?.name} to  {data.features[1].properties?.name}
  </>
}

const pointsPromise = getPoints()

async function getPoints() {
  return (await fetch(API_URL + "/poi?count=2")).json()
}

export default App

