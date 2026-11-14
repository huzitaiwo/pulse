/** Demo invoices. Replaced by Firestore reads when dataSource === "firebase". */
export const billing = {
  paidTrend: { dir: "up", pct: 14.4 },
  invoices: [
    {
      id: "INV-1048",
      customer: "Northstar Health",
      issued: "2026-05-14",
      amount: 18400,
      status: "paid",
    },
    {
      id: "INV-1049",
      customer: "Alloy Works",
      issued: "2026-05-15",
      amount: 9800,
      status: "sent",
    },
    {
      id: "INV-1050",
      customer: "Tensile Labs",
      issued: "2026-05-17",
      amount: 12750,
      status: "draft",
    },
    {
      id: "INV-1042",
      customer: "Solace Financial",
      issued: "2026-04-22",
      amount: 6200,
      status: "overdue",
    },
    {
      id: "INV-1046",
      customer: "Haven & Co.",
      issued: "2026-05-02",
      amount: 11300,
      status: "paid",
    },
  ],
};
