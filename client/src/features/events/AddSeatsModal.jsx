import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import Button from "../../components/ui/Button.jsx";
import Input from "../../components/ui/Input.jsx";
import Modal from "../../components/ui/Modal.jsx";
import { getApiErrorMessage } from "../../lib/axios.js";
import { addSeatsSchema } from "./event.schemas.js";
import { useAddSeatsMutation } from "./useEventMutations.js";

export default function AddSeatsModal({ event, isOpen, onClose }) {
  const addSeatsMutation = useAddSeatsMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(addSeatsSchema),
    defaultValues: {
      seats: 25,
    },
  });

  if (!event || !isOpen) return null;

  const onSubmit = async (values) => {
    try {
      await addSeatsMutation.mutateAsync({
        id: event.id,
        seats: Number(values.seats),
      });
      onClose();
    } catch {
      // Surfaced via addSeatsMutation.error
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add Seats"
      description={`Adding seats to ${event.name} (${event.availableSeats} currently available)`}
      footer={
        <>
          <Button
            variant="outline"
            onClick={onClose}
            disabled={addSeatsMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form="add-seats-form"
            variant="primary"
            isLoading={addSeatsMutation.isPending}
          >
            Confirm
          </Button>
        </>
      }
    >
      <form
        id="add-seats-form"
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-4"
      >
        {addSeatsMutation.isError && (
          <div
            role="alert"
            className="p-3 rounded-lg bg-error-container text-on-error-container text-body-sm font-medium"
          >
            {getApiErrorMessage(addSeatsMutation.error, "Failed to add seats")}
          </div>
        )}

        <Input
          label="Number of additional seats"
          type="number"
          min="1"
          step="1"
          className="font-mono tabular-nums"
          error={errors.seats?.message}
          {...register("seats")}
        />
      </form>
    </Modal>
  );
}
