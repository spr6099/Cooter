import React, { useEffect, useState } from "react";

// ✔ Used React.memo
// ✔ Clean immutable updates (map, spread)
// ✔ Nested structure handled correctly
// ✔ Optimized change handlers
// ✔ Removed unnecessary useEffect (good decision)

const CateringTable = React.memo(({ value = [], onChange }) => {
  const [caterings, setCaterings] = useState(value);

  // console.log(caterings);
  const servingOptions = [
    { label: "Buffet", value: "buffet" },
    { label: "Line Service", value: "lineService" },
    { label: "Table Setting", value: "tableSetting" },
    { label: "Live Counter", value: "liveCounter" },
    { label: "Arabian Type", value: "arabianType" },
    { label: "Other", value: "other" },
  ];

  const handleCateringChange = (index, field, value) => {
    const updated = caterings.map((item, i) =>
      i === index ? { ...item, [field]: value } : item,
    );
    updateCaterings(updated);
  };

  const handleMenuChange = (cIndex, mIndex, field, value) => {
    const updated = caterings.map((c, i) => {
      if (i !== cIndex) return c;

      return {
        ...c,
        menus: c.menus.map((m, j) =>
          j === mIndex ? { ...m, [field]: value } : m,
        ),
      };
    });

    updateCaterings(updated);
  };

  const handleItemChange = (cIndex, mIndex, iIndex, value) => {
    const updated = caterings.map((c, i) => {
      if (i !== cIndex) return c;

      return {
        ...c,
        menus: c.menus.map((m, j) => {
          if (j !== mIndex) return m;

          return {
            ...m,
            items: m.items.map((item, k) => (k === iIndex ? value : item)),
          };
        }),
      };
    });

    updateCaterings(updated);
  };
  const addCatering = () => {
    const updated = [
      ...caterings,
      {
        title: "",
        pax: "",
        staff: "",
        amount: "",
        amountType: "total", // ✅ NEW
        serving: "",
        customServing: "",
        description: "",
        menus: [{ type: "", items: [""] }],
      },
    ];
    updateCaterings(updated);
  };

  const removeCatering = (index) => {
    const updated = caterings.filter((_, i) => i !== index);
    updateCaterings(updated);
  };

  const addMenu = (cIndex) => {
    const updated = [...caterings];
    updated[cIndex].menus.push({ type: "", items: [""] });
    updateCaterings(updated);
  };

  const removeMenu = (cIndex, mIndex) => {
    const updated = [...caterings];
    updated[cIndex].menus = updated[cIndex].menus.filter(
      (_, i) => i !== mIndex,
    );
    updateCaterings(updated);
  };

  const addItem = (cIndex, mIndex) => {
    const updated = [...caterings];
    updated[cIndex].menus[mIndex].items.push("");
    updateCaterings(updated);
  };

  const removeItem = (cIndex, mIndex, iIndex) => {
    const updated = [...caterings];
    updated[cIndex].menus[mIndex].items = updated[cIndex].menus[
      mIndex
    ].items.filter((_, i) => i !== iIndex);
    updateCaterings(updated);
  };


  useEffect(() => {
  setCaterings(value || []);
}, []); // simplest fix

  const updateCaterings = (updated) => {
    setCaterings(updated);

    onChange && onChange(updated);
  };

  // useEffect(() => {
  //   onChange && onChange(caterings);
  // }, [caterings]);


// useEffect(() => {
//   setCaterings(value || []);
// }, [value]);
  return (
    <div className="w-full">
      {caterings.map((catering, cIndex) => {
        // ✅ FIX: move calculation inside map
        const totalAmount =
          catering.amountType === "perPerson"
            ? Number(catering.amount || 0) * Number(catering.pax || 0)
            : Number(catering.amount || 0);

        return (
          <div
            key={cIndex}
            className="bg-white shadow-lg rounded-xl mb-8 border overflow-hidden"
          >
            {/* 🔥 HEADER */}
            <div className="bg-blue-600 text-white px-5 py-3 flex justify-between items-center">
              <div className="flex flex-col">
                <label className="text-xs text-gray-400 font-semibold">
                  Title
                </label>
                <input
                  value={catering.title}
                  placeholder="Catering.."
                  onChange={(e) =>
                    handleCateringChange(cIndex, "title", e.target.value)
                  }
                  className="bg-transparent border-b border-white outline-none text-lg font-semibold"
                />
              </div>

              <button
                onClick={() => removeCatering(cIndex)}
                className="bg-red-500 hover:bg-red-600 px-3 py-1 rounded text-sm"
              >
                Delete
              </button>
            </div>

            {/* 💰 TOTAL DISPLAY */}
            <div className="bg-green-50 px-5 py-3 flex justify-between items-center border-b">
              <div className="text-sm text-gray-600">
                {catering.amountType === "perPerson" && (
                  <span>
                    ₹ {catering.amount || 0} × {catering.pax || 0}
                  </span>
                )}
              </div>

              <div className="text-lg font-bold text-green-700">
                ₹ {totalAmount.toLocaleString()}
              </div>
            </div>

            {/* 🔹 DETAILS */}
            <div className="p-5 grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="label-xs">pax</label>
                <input
                  type="number"
                  placeholder="Pax"
                  value={catering.pax}
                  onChange={(e) =>
                    handleCateringChange(cIndex, "pax", e.target.value)
                  }
                  className="input"
                />
              </div>

              <div>
                <label className="label-xs">staff count</label>
                <input
                  type="number"
                  placeholder="Staff"
                  value={catering.staff}
                  onChange={(e) =>
                    handleCateringChange(cIndex, "staff", e.target.value)
                  }
                  className="input"
                />
              </div>

              {/* 💰 Amount + Type */}
              <div className="col-span-2 flex gap-2">
                <div className="w-full">
                  <label className="label-xs">amount</label>
                  <input
                    type="number"
                    placeholder="Amount"
                    value={catering.amount}
                    onChange={(e) =>
                      handleCateringChange(cIndex, "amount", e.target.value)
                    }
                    className="input"
                  />
                </div>

                <div className="w-full">
                  <label className="label-xs">amount type</label>
                  <select
                    value={catering.amountType}
                    onChange={(e) =>
                      handleCateringChange(cIndex, "amountType", e.target.value)
                    }
                    className="input"
                  >
                    <option value="total">Total</option>
                    <option value="perPerson">Per Person</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-2 w-full col-span-2">
                <div className="w-full">
                  <label className="label-xs">serving type</label>
                  <select
                    value={catering.serving || ""}
                    onChange={(e) =>
                      handleCateringChange(cIndex, "serving", e.target.value)
                    }
                    className="input"
                  >
                    <option value="" disabled>
                      Select Serving Type
                    </option>
                    {servingOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Show input if "Other" OR custom value */}
                <div className="w-full">
                  {catering.serving === "other" && (
                    <>
                      <label className="label-xs">custom service</label>
                      <input
                        placeholder="Enter custom service"
                        value={catering.customServing || ""}
                        onChange={(e) =>
                          handleCateringChange(
                            cIndex,
                            "customServing",
                            e.target.value,
                          )
                        }
                        className="input"
                      />
                    </>
                  )}
                </div>
              </div>

              <div className="col-span-2">
                <label className="label-xs">description</label>
                <input
                  placeholder="Description"
                  value={catering.description}
                  onChange={(e) =>
                    handleCateringChange(cIndex, "description", e.target.value)
                  }
                  className="input"
                />
              </div>
            </div>

            {/* 🔹 TABLE */}
            <div className="px-5 pb-5">
              <table className="w-full border rounded-lg overflow-hidden">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="border p-2 text-left">Menu</th>
                    <th className="border p-2 text-left">Items</th>
                    <th className="border p-2 text-center">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {catering.menus.map((menu, mIndex) => (
                    <tr key={mIndex}>
                      <td className="border p-2 align-top">
                        <input
                          value={menu.type}
                          onChange={(e) =>
                            handleMenuChange(
                              cIndex,
                              mIndex,
                              "type",
                              e.target.value,
                            )
                          }
                          className="w-full p-2 border rounded"
                          placeholder="Menu type"
                        />
                      </td>

                      <td className="border p-2">
                        {menu.items.map((item, iIndex) => (
                          <div key={iIndex} className="flex gap-2 mb-2">
                            <input
                              value={item}
                              onChange={(e) =>
                                handleItemChange(
                                  cIndex,
                                  mIndex,
                                  iIndex,
                                  e.target.value,
                                )
                              }
                              className="w-full border p-2 rounded"
                              placeholder="Item name"
                            />

                            <button
                              onClick={() => removeItem(cIndex, mIndex, iIndex)}
                              className="text-red-500"
                            >
                              ❌
                            </button>
                          </div>
                        ))}

                        <button
                          onClick={() => addItem(cIndex, mIndex)}
                          className="text-blue-600 text-sm"
                        >
                          + Add Item
                        </button>
                      </td>

                      <td className="border p-2 text-center">
                        <button
                          onClick={() => removeMenu(cIndex, mIndex)}
                          className="text-red-500"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <button
                onClick={() => addMenu(cIndex)}
                className="mt-3 px-4 py-1 bg-green-500 hover:bg-green-600 text-white rounded"
              >
                + Add Menu
              </button>
            </div>
          </div>
        );
      })}

      {/* ADD SECTION */}
      <button
        onClick={addCatering}
        className="px-5 py-2 bg-blue-600 text-white rounded-lg"
      >
        + Add Catering Section
      </button>
    </div>
  );
});

export default CateringTable;

// import React, { useEffect, useState } from "react";

// // ✔ Used React.memo
// // ✔ Clean immutable updates (map, spread)
// // ✔ Nested structure handled correctly
// // ✔ Optimized change handlers
// // ✔ Removed unnecessary useEffect (good decision)

// const CateringTable = React.memo(({ onChange }) => {
//   const [caterings, setCaterings] = useState([]);

//   // console.log(caterings);
//   const servingOptions = [
//     { label: "Buffet", value: "buffet" },
//     { label: "Line Service", value: "lineService" },
//     { label: "Table Setting", value: "tableSetting" },
//     { label: "Live Counter", value: "liveCounter" },
//     { label: "Arabian Type", value: "arabianType" },
//     { label: "Other", value: "other" },
//   ];

//   const handleCateringChange = (index, field, value) => {
//     const updated = caterings.map((item, i) =>
//       i === index ? { ...item, [field]: value } : item,
//     );
//     updateCaterings(updated);
//   };

//   const handleMenuChange = (cIndex, mIndex, field, value) => {
//     const updated = caterings.map((c, i) => {
//       if (i !== cIndex) return c;

//       return {
//         ...c,
//         menus: c.menus.map((m, j) =>
//           j === mIndex ? { ...m, [field]: value } : m,
//         ),
//       };
//     });

//     updateCaterings(updated);
//   };

//   const handleItemChange = (cIndex, mIndex, iIndex, value) => {
//     const updated = caterings.map((c, i) => {
//       if (i !== cIndex) return c;

//       return {
//         ...c,
//         menus: c.menus.map((m, j) => {
//           if (j !== mIndex) return m;

//           return {
//             ...m,
//             items: m.items.map((item, k) => (k === iIndex ? value : item)),
//           };
//         }),
//       };
//     });

//     updateCaterings(updated);
//   };
//   const addCatering = () => {
//     const updated = [
//       ...caterings,
//       {
//         title: "",
//         pax: "",
//         staff: "",
//         amount: "",
//         amountType: "total", // ✅ NEW
//         serving: "",
//         customServing: "",
//         description: "",
//         menus: [{ type: "", items: [""] }],
//       },
//     ];
//     updateCaterings(updated);
//   };

//  const removeCatering = (index) => {
//   const updated = caterings.filter((_, i) => i !== index);
//   updateCaterings(updated);
// };

//   const addMenu = (cIndex) => {
//     const updated = [...caterings];
//     updated[cIndex].menus.push({ type: "", items: [""] });
//     updateCaterings(updated);
//   };

//   const removeMenu = (cIndex, mIndex) => {
//     const updated = [...caterings];
//     updated[cIndex].menus = updated[cIndex].menus.filter(
//       (_, i) => i !== mIndex,
//     );
//     updateCaterings(updated);
//   };

//   const addItem = (cIndex, mIndex) => {
//     const updated = [...caterings];
//     updated[cIndex].menus[mIndex].items.push("");
//     updateCaterings(updated);
//   };

//   const removeItem = (cIndex, mIndex, iIndex) => {
//     const updated = [...caterings];
//     updated[cIndex].menus[mIndex].items = updated[cIndex].menus[
//       mIndex
//     ].items.filter((_, i) => i !== iIndex);
//     updateCaterings(updated);
//   };

//   const updateCaterings = (updated) => {
//     setCaterings(updated);

//     onChange && onChange(updated);
//   };

//   // useEffect(() => {
//   //   onChange && onChange(caterings);
//   // }, [caterings]);

//   return (
//     <div className="w-full">
//       {caterings.map((catering, cIndex) => {
//         // ✅ FIX: move calculation inside map
//         const totalAmount =
//           catering.amountType === "perPerson"
//             ? Number(catering.amount || 0) * Number(catering.pax || 0)
//             : Number(catering.amount || 0);

//         return (
//           <div
//             key={cIndex}
//             className="bg-white shadow-lg rounded-xl mb-8 border overflow-hidden"
//           >
//             {/* 🔥 HEADER */}
//             <div className="bg-blue-600 text-white px-5 py-3 flex justify-between items-center">
//               <div className="flex flex-col">
//                 <label className="text-xs text-gray-400 font-semibold">
//                   Title
//                 </label>
//                 <input
//                   value={catering.title}
//                   placeholder="Catering.."
//                   onChange={(e) =>
//                     handleCateringChange(cIndex, "title", e.target.value)
//                   }
//                   className="bg-transparent border-b border-white outline-none text-lg font-semibold"
//                 />
//               </div>

//               <button
//                 onClick={() => removeCatering(cIndex)}
//                 className="bg-red-500 hover:bg-red-600 px-3 py-1 rounded text-sm"
//               >
//                 Delete
//               </button>
//             </div>

//             {/* 💰 TOTAL DISPLAY */}
//             <div className="bg-green-50 px-5 py-3 flex justify-between items-center border-b">
//               <div className="text-sm text-gray-600">
//                 {catering.amountType === "perPerson" && (
//                   <span>
//                     ₹ {catering.amount || 0} × {catering.pax || 0}
//                   </span>
//                 )}
//               </div>

//               <div className="text-lg font-bold text-green-700">
//                 ₹ {totalAmount.toLocaleString()}
//               </div>
//             </div>

//             {/* 🔹 DETAILS */}
//             <div className="p-5 grid grid-cols-2 md:grid-cols-4 gap-4">
//               <div>
//                 <label className="label-xs">pax</label>
//                 <input
//                   type="number"
//                   placeholder="Pax"
//                   value={catering.pax}
//                   onChange={(e) =>
//                     handleCateringChange(cIndex, "pax", e.target.value)
//                   }
//                   className="input"
//                 />
//               </div>

//               <div>
//                 <label className="label-xs">staff count</label>
//                 <input
//                   type="number"
//                   placeholder="Staff"
//                   value={catering.staff}
//                   onChange={(e) =>
//                     handleCateringChange(cIndex, "staff", e.target.value)
//                   }
//                   className="input"
//                 />
//               </div>

//               {/* 💰 Amount + Type */}
//               <div className="col-span-2 flex gap-2">
//                 <div className="w-full">
//                   <label className="label-xs">amount</label>
//                   <input
//                     type="number"
//                     placeholder="Amount"
//                     value={catering.amount}
//                     onChange={(e) =>
//                       handleCateringChange(cIndex, "amount", e.target.value)
//                     }
//                     className="input"
//                   />
//                 </div>

//                 <div className="w-full">
//                   <label className="label-xs">amount type</label>
//                   <select
//                     value={catering.amountType}
//                     onChange={(e) =>
//                       handleCateringChange(cIndex, "amountType", e.target.value)
//                     }
//                     className="input"
//                   >
//                     <option value="total">Total</option>
//                     <option value="perPerson">Per Person</option>
//                   </select>
//                 </div>
//               </div>

//               <div className="flex gap-2 w-full col-span-2">
//                 <div className="w-full">
//                   <label className="label-xs">serving type</label>
//                   <select
//                     value={catering.serving || ""}
//                     onChange={(e) =>
//                       handleCateringChange(cIndex, "serving", e.target.value)
//                     }
//                     className="input"
//                   >
//                     <option value="" disabled>
//                       Select Serving Type
//                     </option>
//                     {servingOptions.map((opt) => (
//                       <option key={opt.value} value={opt.value}>
//                         {opt.label}
//                       </option>
//                     ))}
//                   </select>
//                 </div>

//                 {/* Show input if "Other" OR custom value */}
//                 <div className="w-full">
//                   {catering.serving === "other" && (
//                     <>
//                       <label className="label-xs">custom service</label>
//                       <input
//                         placeholder="Enter custom service"
//                         value={catering.customServing || ""}
//                         onChange={(e) =>
//                           handleCateringChange(
//                             cIndex,
//                             "customServing",
//                             e.target.value,
//                           )
//                         }
//                         className="input"
//                       />
//                     </>
//                   )}
//                 </div>
//               </div>

//               <div className="col-span-2">
//                 <label className="label-xs">description</label>
//                 <input
//                   placeholder="Description"
//                   value={catering.description}
//                   onChange={(e) =>
//                     handleCateringChange(cIndex, "description", e.target.value)
//                   }
//                   className="input"
//                 />
//               </div>
//             </div>

//             {/* 🔹 TABLE */}
//             <div className="px-5 pb-5">
//               <table className="w-full border rounded-lg overflow-hidden">
//                 <thead className="bg-gray-100">
//                   <tr>
//                     <th className="border p-2 text-left">Menu</th>
//                     <th className="border p-2 text-left">Items</th>
//                     <th className="border p-2 text-center">Action</th>
//                   </tr>
//                 </thead>

//                 <tbody>
//                   {catering.menus.map((menu, mIndex) => (
//                     <tr key={mIndex}>
//                       <td className="border p-2 align-top">
//                         <input
//                           value={menu.type}
//                           onChange={(e) =>
//                             handleMenuChange(
//                               cIndex,
//                               mIndex,
//                               "type",
//                               e.target.value,
//                             )
//                           }
//                           className="w-full p-2 border rounded"
//                           placeholder="Menu type"
//                         />
//                       </td>

//                       <td className="border p-2">
//                         {menu.items.map((item, iIndex) => (
//                           <div key={iIndex} className="flex gap-2 mb-2">
//                             <input
//                               value={item}
//                               onChange={(e) =>
//                                 handleItemChange(
//                                   cIndex,
//                                   mIndex,
//                                   iIndex,
//                                   e.target.value,
//                                 )
//                               }
//                               className="w-full border p-2 rounded"
//                               placeholder="Item name"
//                             />

//                             <button
//                               onClick={() => removeItem(cIndex, mIndex, iIndex)}
//                               className="text-red-500"
//                             >
//                               ❌
//                             </button>
//                           </div>
//                         ))}

//                         <button
//                           onClick={() => addItem(cIndex, mIndex)}
//                           className="text-blue-600 text-sm"
//                         >
//                           + Add Item
//                         </button>
//                       </td>

//                       <td className="border p-2 text-center">
//                         <button
//                           onClick={() => removeMenu(cIndex, mIndex)}
//                           className="text-red-500"
//                         >
//                           Delete
//                         </button>
//                       </td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>

//               <button
//                 onClick={() => addMenu(cIndex)}
//                 className="mt-3 px-4 py-1 bg-green-500 hover:bg-green-600 text-white rounded"
//               >
//                 + Add Menu
//               </button>
//             </div>
//           </div>
//         );
//       })}

//       {/* ADD SECTION */}
//       <button
//         onClick={addCatering}
//         className="px-5 py-2 bg-blue-600 text-white rounded-lg"
//       >
//         + Add Catering Section
//       </button>
//     </div>
//   );
// });

// export default CateringTable;
