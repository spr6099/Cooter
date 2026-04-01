export const validateForm = (formData) => {
  if (!formData.customer_name.trim()) {
    alert("Customer name is required");
    return false;
  }

  if (!formData.event_name.trim()) {
    alert("Event name is required");
    return false;
  }

  if (!formData.work_date) {
    alert("Work date is required");
    return false;
  }

  return true;
};