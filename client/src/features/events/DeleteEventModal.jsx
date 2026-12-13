import Button from "../../components/ui/Button.jsx";
import Modal from "../../components/ui/Modal.jsx";
import { getApiErrorMessage } from "../../lib/axios.js";
import { useDeleteEventMutation } from "./useEventMutations.js";

export default function DeleteEventModal({ event, isOpen, onClose }) {
  const deleteMutation = useDeleteEventMutation();

  if (!event || !isOpen) return null;

  const handleConfirm = async () => {
    try {
      await deleteMutation.mutateAsync(event.id);
      onClose();
    } catch {
      // Surfaced via deleteMutation.error
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      variant="alert"
      title="Delete Event?"
      footer={
        <>
          <Button
            variant="outline"
            onClick={onClose}
            disabled={deleteMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            isLoading={deleteMutation.isPending}
            onClick={handleConfirm}
          >
            Delete Event
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <p className="text-body-md text-on-surface-variant">
          Delete{" "}
          <span className="font-semibold text-on-surface">
            &ldquo;{event.name}&rdquo;
          </span>{" "}
          (<span className="text-mono-md text-on-surface">{event.eventCode}</span>
          )? This will remove the event from upcoming listings.
        </p>

        {deleteMutation.isError && (
          <div
            role="alert"
            className="p-3 rounded-lg bg-error-container text-on-error-container text-body-sm font-medium"
          >
            {getApiErrorMessage(deleteMutation.error, "Failed to delete event")}
          </div>
        )}
      </div>
    </Modal>
  );
}
