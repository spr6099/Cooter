export const createEventDTO = (data) => {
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
      total: Number(data.payment?.total) || 0,
      advance: Number(data.payment?.advance) || 0,
      balance: Number(data.payment?.balance) || 0,
      status: data.payment?.status || "pending",
    },

    items: data.items || [],

    eventImages: data.images || data.eventImages || [],
    status: data.status || "pending",
  };
};
