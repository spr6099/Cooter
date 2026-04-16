import { useState } from "react";
import { calculateTotal } from "../utils/calculateTotal";

export const useItemForm = (initialState) => {
  const [item, setItem] = useState(initialState);

  const inputHandleChange = (field, value) => {
    const updated = { ...item, [field]: value };
    const total = calculateTotal(updated);
    setItem({ ...updated, total });
  };

  return { item, setItem, inputHandleChange };
};