import { AppData } from "../types";

export async function fetchData(): Promise<AppData> {
  const response = await fetch("/api/data");
  if (!response.ok) throw new Error("Failed to fetch data");
  return response.json();
}

export async function saveData(data: AppData): Promise<void> {
  const response = await fetch("/api/data", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error("Failed to save data");
}
