import { useEffect, useState, type ReactNode } from "react";
import { Route, Routes } from "react-router";
import useSWR from "swr";

import "./styles.css";
import ArtPieceDetailsPage from "./components/ArtPieceDetailsPage";
import ArtPieces from "./components/ArtPieces";
import FavoritesPage from "./components/FavoritesPage";
import Navigation from "./components/Navigation";
import Spotlight from "./components/Spotlight";
import type { ArtPiece, ArtPieceInfo } from "./types";
import {
  loadArtPiecesInfo,
  saveArtPiecesInfo,
} from "./utils/artPiecesInfoStorage";
import getRandomArtPiece from "./utils/getRandomArtPiece";
import isFavorite from "./utils/isFavorite";

const API_URL = "https://example-apis.vercel.app/api/art";

async function fetcher(url: string): Promise<ArtPiece[]> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch art pieces: ${response.status}`);
  }
  const data: ArtPiece[] = await response.json();
  return data;
}

type LayoutProps = {
  children: ReactNode;
};

function Layout({ children }: LayoutProps) {
  return (
    <>
      <main>{children}</main>
      <Navigation />
    </>
  );
}

export default function App() {
  const { data, error, isLoading } = useSWR<ArtPiece[]>(API_URL, fetcher);
  const [spotlightSlug, setSpotlightSlug] = useState<string>();
  const [artPiecesInfo, setArtPiecesInfo] =
    useState<ArtPieceInfo[]>(loadArtPiecesInfo);

  useEffect(() => {
    saveArtPiecesInfo(artPiecesInfo);
  }, [artPiecesInfo]);

  function handleToggleFavorite(slug: string) {
    setArtPiecesInfo((currentInfo) => {
      if (!currentInfo.some((info) => info.slug === slug)) {
        return [...currentInfo, { slug, isFavorite: true, comments: [] }];
      }
      return currentInfo.map((info) =>
        info.slug === slug ? { ...info, isFavorite: !info.isFavorite } : info
      );
    });
  }

  function handleAddComment(slug: string, text: string) {
    const comment = { text, date: new Date().toISOString() };
    setArtPiecesInfo((currentInfo) => {
      if (!currentInfo.some((info) => info.slug === slug)) {
        return [
          ...currentInfo,
          { slug, isFavorite: false, comments: [comment] },
        ];
      }
      return currentInfo.map((info) =>
        info.slug === slug
          ? { ...info, comments: [...info.comments, comment] }
          : info
      );
    });
  }

  if (isLoading) {
    return (
      <Layout>
        <p>Loading art pieces…</p>
      </Layout>
    );
  }

  if (error || !data) {
    return (
      <Layout>
        <p>Failed to load art pieces.</p>
      </Layout>
    );
  }

  // Pick the spotlight once per session; only pick again if it is no longer in the data.
  if (!data.some((piece) => piece.slug === spotlightSlug)) {
    setSpotlightSlug(getRandomArtPiece(data).slug);
  }

  const spotlightPiece = data.find((piece) => piece.slug === spotlightSlug);

  return (
    <Layout>
      <Routes>
        <Route
          path="/"
          element={
            spotlightPiece && (
              <Spotlight
                image={spotlightPiece.imageSource}
                title={spotlightPiece.name}
                artist={spotlightPiece.artist}
                isFavorite={isFavorite(artPiecesInfo, spotlightPiece.slug)}
                onToggleFavorite={() =>
                  handleToggleFavorite(spotlightPiece.slug)
                }
              />
            )
          }
        />
        <Route
          path="/art-pieces"
          element={
            <ArtPieces
              title="Gallery"
              pieces={data}
              artPiecesInfo={artPiecesInfo}
              onToggleFavorite={handleToggleFavorite}
            />
          }
        />
        <Route
          path="/art-pieces/:slug"
          element={
            <ArtPieceDetailsPage
              pieces={data}
              artPiecesInfo={artPiecesInfo}
              onToggleFavorite={handleToggleFavorite}
              onAddComment={handleAddComment}
            />
          }
        />
        <Route
          path="/favorites"
          element={
            <FavoritesPage
              pieces={data}
              artPiecesInfo={artPiecesInfo}
              onToggleFavorite={handleToggleFavorite}
            />
          }
        />
        <Route path="*" element={<h1>Page not found</h1>} />
      </Routes>
    </Layout>
  );
}
