import Button from "../../components/ui/Button.jsx";
import Modal from "../../components/ui/Modal.jsx";
import { getApiErrorMessage } from "../../lib/axios.js";
import { useCancelBookingMutation } from "./useBookingMutations.js";

export default function CancelBookingModal({ booking, isOpen, onClose }) {
  const cancelMutation = useCancelBookingMutation();

  if (!booking || !isOpen) return null;

  const handleConfirm = async () => {
    try {
      await cancelMutation.mutateAsync(booking.id);
      onClose();
    } catch {
      // Error surfaced via cancelMutation.error
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      variant="alert"
      title="Cancel Booking?"
      footer={
        <>
          <Button
            variant="outline"
            onClick={onClose}
            disabled={cancelMutation.isPending}
          >
            Keep Booking
          </Button>
          <Button
            variant="danger"
            isLoading={cancelMutation.isPending}
            onClick={handleConfirm}
          >
            Confirm Cancellation
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <p className="text-body-md text-on-surface-variant">
          Cancel booking{" "}
          <span className="text-mono-md text-on-surface">{booking.id}</span> for{" "}
          <span className="font-semibold text-on-surface">
            {booking.event?.name}
          </span>
          ? Your {booking.tickets} {booking.tickets === 1 ? "seat" : "seats"}{" "}
          will be released immediately.
        </p>

        {cancelMutation.isError && (
          <div
            role="alert"
            className="p-3 rounded-lg bg-error-container text-on-error-container text-body-sm font-medium"
          >
            {getApiErrorMessage(
              cancelMutation.error,
              "Unable to cancel booking",
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
