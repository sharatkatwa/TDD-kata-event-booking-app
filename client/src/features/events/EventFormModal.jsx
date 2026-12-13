import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import ImageUpload from "../../components/shared/ImageUpload.jsx";
import Button from "../../components/ui/Button.jsx";
import Input from "../../components/ui/Input.jsx";
import Modal from "../../components/ui/Modal.jsx";
import { getApiErrorMessage } from "../../lib/axios.js";
import { eventFormSchema } from "./event.schemas.js";
import {
  useCreateEventMutation,
  useUpdateEventMutation,
} from "./useEventMutations.js";

const CATEGORY_OPTIONS = [
  { label: "Concerts", value: "concert" },
  { label: "Conferences", value: "conference" },
  { label: "Sports", value: "sports" },
  { label: "Theatre", value: "theatre" },
];

function toDateTimeLocalValue(isoOrDate) {
  if (!isoOrDate) return "";
  const date = new Date(isoOrDate);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate(),
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function getDefaultStartDateTime() {
  const nextWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  nextWeek.setMinutes(0, 0, 0);
  return toDateTimeLocalValue(nextWeek);
}

export default function EventFormModal({ event = null, isOpen, onClose }) {
  const isEdit = Boolean(event);
  const [isImageUploading, setIsImageUploading] = useState(false);
  const createMutation = useCreateEventMutation();
  const updateMutation = useUpdateEventMutation();
  const activeMutation = isEdit ? updateMutation : createMutation;

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(eventFormSchema),
    defaultValues: isEdit
      ? {
          name: event.name ?? "",
          eventCode: event.eventCode ?? "",
          category: event.category ?? "concert",
          venue: event.venue ?? "",
          imageUrl: event.imageUrl ?? "",
          startsAt: toDateTimeLocalValue(event.startsAt),
          ticketPrice: event.ticketPrice ?? 0,
          availableSeats: event.availableSeats ?? 0,
        }
      : {
          name: "",
          eventCode: "",
          category: "concert",
          venue: "",
          imageUrl: "",
          startsAt: getDefaultStartDateTime(),
          ticketPrice: "",
          availableSeats: "",
        },
  });

  const imageUrl = useWatch({ control, name: "imageUrl" });

  if (!isOpen) return null;

  const onSubmit = async (values) => {
    const payload = {
      name: values.name.trim(),
      eventCode: values.eventCode.trim(),
      category: values.category.trim(),
      venue: values.venue.trim(),
      imageUrl: values.imageUrl?.trim() ? values.imageUrl.trim() : null,
      startsAt: new Date(values.startsAt).toISOString(),
      ticketPrice: Number(values.ticketPrice),
      availableSeats: Number(values.availableSeats),
    };

    try {
      if (isEdit) {
        await updateMutation.mutateAsync({ id: event.id, data: payload });
      } else {
        await createMutation.mutateAsync(payload);
      }
      onClose();
    } catch {
      // Surfaced via activeMutation.error
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? "Edit Event" : "Create Event"}
      description="Configure event details, pricing, and seat capacity."
      footer={
        <>
          <Button
            variant="outline"
            onClick={onClose}
            disabled={activeMutation.isPending || isImageUploading}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form="admin-event-form"
            variant="primary"
            disabled={isImageUploading}
            isLoading={activeMutation.isPending}
          >
            Save Event
          </Button>
        </>
      }
    >
      <form
        id="admin-event-form"
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        className="grid grid-cols-1 sm:grid-cols-2 gap-4"
      >
        {activeMutation.isError && (
          <div
            role="alert"
            className="sm:col-span-2 p-3 rounded-lg bg-error-container text-on-error-container text-body-sm font-medium"
          >
            {getApiErrorMessage(activeMutation.error, "Failed to save event")}
          </div>
        )}

        <Input
          label="Event name"
          placeholder="e.g. Autumn Jazz Gala"
          containerClassName="sm:col-span-2"
          error={errors.name?.message}
          {...register("name")}
        />

        <Input
          label="Event code"
          placeholder="EVT-2201"
          className="font-mono"
          error={errors.eventCode?.message}
          {...register("eventCode")}
        />

        <div className="flex flex-col gap-1.5">
          <label htmlFor="event-category" className="text-label-lg text-on-surface">
            Category
          </label>
          <select
            id="event-category"
            className="w-full h-10 px-3 rounded-lg bg-surface text-body-md text-on-surface border border-outline-variant focus:outline-none focus:border-primary-container focus:ring-4 focus:ring-primary-container/15"
            {...register("category")}
          >
            {CATEGORY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          {errors.category?.message && (
            <p role="alert" className="text-body-sm text-error font-medium">
              {errors.category.message}
            </p>
          )}
        </div>

        <Input
          label="Venue"
          placeholder="Symphony Hall, Boston"
          containerClassName="sm:col-span-2"
          error={errors.venue?.message}
          {...register("venue")}
        />

        <ImageUpload
          label="Event image"
          value={imageUrl}
          folder="/events"
          disabled={activeMutation.isPending}
          onUploadingChange={setIsImageUploading}
          onChange={(asset) =>
            setValue("imageUrl", asset?.url ?? "", {
              shouldDirty: true,
              shouldValidate: true,
            })
          }
          className="sm:col-span-2"
        />

        <Input
          label="Date & time"
          type="datetime-local"
          containerClassName="sm:col-span-2"
          error={errors.startsAt?.message}
          {...register("startsAt")}
        />

        <Input
          label="Ticket price ($)"
          type="number"
          min="0"
          step="0.01"
          placeholder="85.00"
          className="font-mono tabular-nums"
          error={errors.ticketPrice?.message}
          {...register("ticketPrice")}
        />

        <Input
          label="Available seats"
          type="number"
          min="0"
          step="1"
          placeholder="120"
          className="font-mono tabular-nums"
          error={errors.availableSeats?.message}
          {...register("availableSeats")}
        />
      </form>
    </Modal>
  );
}
