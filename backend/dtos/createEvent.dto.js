export const createEventDTO = (data) => {
  if (!data.customer_name || !data.event_name) {
  throw new Error("Required fields missing");
}
  return {
    customer_name: data.customer_name?.trim(),
    event_name: data.event_name?.trim(),

    address: data.address,
    contact_number: data.contact_number,

    booking_date: data.booking_date,
    work_date: data.work_date,
    function_date: data.function_date,
    packup_date: data.packup_date,

    work_description: data.work_description || "",

    payment: {
      advance: Number(data.payment?.advance) || 0,
    },

    items: data.items || [],
    catering: data.catering || [],
    extraExpenses: data.extraExpenses || [],
    eventImages: data.images || data.eventImages || [],
    status: data.status || "pending",
  };
};
