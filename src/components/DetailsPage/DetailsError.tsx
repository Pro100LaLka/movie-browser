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
  if (error instanceof HttpError && error.status === 404)
    return <NotFoundPage />;

  return (
    <StatusMessage
      icon={<ExclamationIcon />}
      message={title}
      recommendation="Check your connection or try again later."
      buttonMessage="Try again"
      buttonAction={onRetry}
    />
  );
}

export default DetailsError;
