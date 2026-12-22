import { Route, Routes } from "react-router";
import { Layout } from "./components/Layout";
import HomePage from "./pages/HomePage";
import BrowsePage from "./pages/BrowsePage";
import NotFoundPage from "./pages/NotFoundPage";
import MovieDetailsPage from "./pages/MovieDetailsPage";
import SearchPage from "./pages/SearchPage";

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />}></Route>
        <Route
          path="movies"
          element={<BrowsePage key="movie" mediaType="movie" />}
        />
        <Route path="tv" element={<BrowsePage key="tv" mediaType="tv" />} />
        <Route path="movies/:movieId" element={<MovieDetailsPage />}></Route>
        <Route path="search" element={<SearchPage />}></Route>
        <Route path="*" element={<NotFoundPage />}></Route>
      </Route>
    </Routes>
  );
}

export default App;
