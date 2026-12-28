import { useTranslation } from "react-i18next";
import { HttpError } from "../../api/HttpError";
import NotFoundPage from "../../pages/NotFoundPage";
import ExclamationIcon from "../Icons/ExclamationIcon";
import StatusMessage from "../Shared/StatusMessage";

interface DetailsErrorProps {
  error: Error;
  title: string;
  onRetry: () => void;
}

function DetailsError({ error, title, onRetry }: DetailsErrorProps) {
  const { t } = useTranslation();

  if (error instanceof HttpError && error.status === 404)
    return <NotFoundPage />;

  return (
    <StatusMessage
      icon={<ExclamationIcon />}
      message={title}
      recommendation={t("laterRetry")}
      buttonMessage={t("retry")}
      buttonAction={onRetry}
    />
  );
}

export default DetailsError;
