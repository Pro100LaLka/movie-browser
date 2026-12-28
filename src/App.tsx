import { Route, Routes } from "react-router";
import { Layout } from "./components/Shared/Layout";
import DiscoverPage from "./pages/DiscoverPage";
import DiscoverRowPage from "./pages/DiscoverRowPage";
import BrowsePage from "./pages/BrowsePage";
import NotFoundPage from "./pages/NotFoundPage";
import DetailsPage from "./pages/DetailsPage";
import SearchPage from "./pages/SearchPage";
import PersonDetailsPage from "./pages/PersonDetailsPage";
import CollectionDetailsPage from "./pages/CollectionDetailsPage";

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<DiscoverPage />}></Route>
        <Route path="discover/:category" element={<DiscoverRowPage />} />
        <Route
          path="movies"
          element={<BrowsePage key="movie" mediaType="movie" />}
        />
        <Route path="tv" element={<BrowsePage key="tv" mediaType="tv" />} />
        <Route path="movies/:id" element={<DetailsPage mediaType="movie" />} />
        <Route path="tv/:id" element={<DetailsPage mediaType="tv" />} />
        <Route path="person/:id" element={<PersonDetailsPage />} />
        <Route path="collections/:id" element={<CollectionDetailsPage />} />
        <Route path="search" element={<SearchPage />}></Route>
        <Route path="*" element={<NotFoundPage />}></Route>
      </Route>
    </Routes>
  );
}

export default App;
