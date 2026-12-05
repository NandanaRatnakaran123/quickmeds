const formatter = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });

export const formatPrice = (paise: number) => formatter.format(paise / 100);

export const rupeesToPaise = (rupees: number) => Math.round(rupees * 100);
