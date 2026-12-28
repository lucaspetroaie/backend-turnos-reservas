import fs from "node:fs/promises";
import { fileURLToPath } from "node:url";

const DEFAULT_BOOKINGS_PATH = fileURLToPath(
  new URL("../data/bookings.json", import.meta.url)
);

export default class BookingsDAO {
  constructor(path = DEFAULT_BOOKINGS_PATH) {
    this.path = path;
  }

  async #readFile() {
    try {
      const content = await fs.readFile(this.path, "utf-8");
      const parsed = JSON.parse(content);
      if (!Array.isArray(parsed)) {
        throw new Error("bookings.json no contiene un arreglo válido.");
      }
      return parsed;
    } catch (error) {
      if (error.code === "ENOENT") return [];
      throw error;
    }
  }

  async #writeFile(items) {
    await fs.writeFile(this.path, `${JSON.stringify(items, null, 2)}\n`, "utf-8");
  }

  async create(bookingData) {
    const items = await this.#readFile();
    const maxId = items.reduce(
      (max, item) => (typeof item.id === "number" && item.id > max ? item.id : max),
      0
    );
    const newBooking = { id: maxId + 1, ...bookingData };
    items.push(newBooking);
    await this.#writeFile(items);
    return newBooking;
  }

  async getById(id) {
    const items = await this.#readFile();
    return items.find((item) => item.id === Number(id)) ?? null;
  }

  async update(id, updatedBooking) {
    const items = await this.#readFile();
    const index = items.findIndex((item) => item.id === Number(id));
    if (index === -1) return null;

    const current = items[index];
    const merged = { ...current, ...updatedBooking, id: current.id };
    items[index] = merged;
    await this.#writeFile(items);
    return merged;
  }
}
