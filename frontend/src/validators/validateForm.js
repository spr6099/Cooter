export const validateForm = (formData) => {
  const mobile = formData.contact_number?.trim();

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
  if (!formData.function_date) {
    alert("function date is required");
    return false;
  }
  if (!formData.packup_date) {
    alert("Packup date is required");
    return false;
  }
  if (!formData.status) {
    alert("status is required");
    return false;
  }

  // == contact number===
  if (mobile) {
    const normalizedMobile = mobile.replace(/^\+91/, "");

    const mobileRegex = /^[6-9]\d{9}$/;

    if (!mobileRegex.test(normalizedMobile)) {
      alert("Enter a valid Indian mobile number");
      return false;
    }
  }

  return true;
};
