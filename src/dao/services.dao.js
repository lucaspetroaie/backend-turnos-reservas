import fs from "node:fs/promises";
import { fileURLToPath } from "node:url";

const DEFAULT_SERVICES_PATH = fileURLToPath(
  new URL("../data/services.json", import.meta.url)
);

export default class ServicesDAO {
  constructor(path = DEFAULT_SERVICES_PATH) {
    this.path = path;
  }

  async #readFile() {
    try {
      const content = await fs.readFile(this.path, "utf-8");
      const parsed = JSON.parse(content);
      if (!Array.isArray(parsed)) {
        throw new Error("services.json no contiene un arreglo válido.");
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

  async getAll() {
    return this.#readFile();
  }

  async getById(id) {
    const items = await this.#readFile();
    return items.find((item) => item.id === Number(id)) ?? null;
  }

  async create(serviceData) {
    const items = await this.#readFile();
    const maxId = items.reduce(
      (max, item) => (typeof item.id === "number" && item.id > max ? item.id : max),
      0
    );
    const newItem = { id: maxId + 1, ...serviceData };
    items.push(newItem);
    await this.#writeFile(items);
    return newItem;
  }

  async update(id, patchData) {
    const items = await this.#readFile();
    const index = items.findIndex((item) => item.id === Number(id));
    if (index === -1) return null;

    const current = items[index];
    const updated = { ...current, ...patchData, id: current.id };
    items[index] = updated;
    await this.#writeFile(items);
    return updated;
  }

  async delete(id) {
    const items = await this.#readFile();
    const index = items.findIndex((item) => item.id === Number(id));
    if (index === -1) return null;

    const [deleted] = items.splice(index, 1);
    await this.#writeFile(items);
    return deleted;
  }
}
