import { useTranslation } from "react-i18next";
import { UNSELECTED_GENRE } from "../../constants/media";
import type { Genre } from "../../types/media";

interface SelectedGenreProps {
  selectedGenre: Genre | undefined;
  onGenreChange: (genre: Genre) => void;
}

function SelectedGenre({ selectedGenre, onGenreChange }: SelectedGenreProps) {
  const { t } = useTranslation();

  return (
    <>
      {selectedGenre && selectedGenre.id !== 0 && (
        <div className="-mt-1 flex items-center">
          <p className="text-primary-hover text-xl">
            {t("genreLabel")} {selectedGenre.name}
          </p>
          <button
            tabIndex={-1}
            onClick={() => onGenreChange(UNSELECTED_GENRE)}
            className="text-primary-hover hover hover:text-primary-active ml-1 size-8 text-2xl"
          >
            &times;
          </button>
          <button
            onClick={() => onGenreChange(UNSELECTED_GENRE)}
            className="text-foreground hover:text-muted outline-primary ml-3 rounded-md px-2 py-1 underline underline-offset-2 focus-visible:outline-2"
          >
            {t("clearFilter")}
          </button>
        </div>
      )}
    </>
  );
}

export default SelectedGenre;
