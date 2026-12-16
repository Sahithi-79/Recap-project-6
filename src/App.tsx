import { useState } from "react";
import { Route, Routes } from "react-router";
import useSWR from "swr";

import "./styles.css";
import ArtPieces from "./components/ArtPieces";
import Spotlight from "./components/Spotlight";
import type { ArtPiece } from "./types";
import getRandomArtPiece from "./utils/getRandomArtPiece";

const API_URL = "https://example-apis.vercel.app/api/art";

async function fetcher(url: string): Promise<ArtPiece[]> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch art pieces: ${response.status}`);
  }
  const data: ArtPiece[] = await response.json();
  return data;
}

export default function App() {
  const { data, error, isLoading } = useSWR<ArtPiece[]>(API_URL, fetcher);
  const [spotlightSlug, setSpotlightSlug] = useState<string>();

  if (isLoading) {
    return (
      <main>
        <p>Loading art pieces…</p>
      </main>
    );
  }

  if (error || !data) {
    return (
      <main>
        <p>Failed to load art pieces.</p>
      </main>
    );
  }

  // Pick the spotlight once per session; only pick again if it is no longer in the data.
  if (!data.some((piece) => piece.slug === spotlightSlug)) {
    setSpotlightSlug(getRandomArtPiece(data).slug);
  }

  const spotlightPiece = data.find((piece) => piece.slug === spotlightSlug);

  return (
    <main>
      <Routes>
        <Route
          path="/"
          element={
            spotlightPiece && (
              <Spotlight
                image={spotlightPiece.imageSource}
                title={spotlightPiece.name}
                artist={spotlightPiece.artist}
              />
            )
          }
        />
        <Route path="/art-pieces" element={<ArtPieces pieces={data} />} />
      </Routes>
    </main>
  );
}
