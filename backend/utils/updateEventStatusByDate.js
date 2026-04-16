export const updateEventStatusByDate = (event) => {
  if (!event.packup_date) return;

  const today = new Date();
  const packupDate = new Date(event.packup_date);

  // remove time part
  today.setHours(0, 0, 0, 0);
  packupDate.setHours(0, 0, 0, 0);
// console.log("qq",today,packupDate)
  if (packupDate < today) {
    if (["confirmed", "highpriority", "inprogress"].includes(event.status)) {
      event.status = "completed";
    } else if (event.status === "enquiry") {
      event.status = "cancelled";
    }
  }
};