import { Route, Routes } from "react-router";
import useSWR from "swr";

import "./styles.css";
import ArtPieces from "./components/ArtPieces";
import type { ArtPiece } from "./types";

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

  return (
    <main>
      <Routes>
        <Route path="/art-pieces" element={<ArtPieces pieces={data} />} />
      </Routes>
    </main>
  );
}
