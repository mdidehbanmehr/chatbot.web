interface ToastProps {
  message: string;
  onRetry?: () => void;
}

export function Toast({ message, onRetry }: ToastProps) {
  return (
    <div className="toast">
      <span>{message}</span>
      {onRetry && (
        <button type="button" className="toast__retry" onClick={onRetry}>
          Retry
        </button>
      )}
    </div>
  );
}
