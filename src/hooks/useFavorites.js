import { useEffect, useMemo, useState } from "react";
import {
  addFavorite,
  favId,
  removeFavorite,
  subscribeToFavorites,
} from "../services/favoritesService";

export default function useFavorites(uid) {
  const [favs, setFavs] = useState([]);

  useEffect(() => subscribeToFavorites(uid, setFavs, () => {}), [uid]);

  const ids = useMemo(() => new Set(favs.map((f) => f.id)), [favs]);

  const isFav = (kind, refId) => ids.has(favId(kind, refId));
  const toggle = (kind, refId) =>
    isFav(kind, refId)
      ? removeFavorite(uid, kind, refId)
      : addFavorite(uid, kind, refId);

  return { isFav, toggle };
}