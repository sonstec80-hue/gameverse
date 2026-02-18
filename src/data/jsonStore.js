const fs = require('fs/promises');
const path = require('path');

class JsonStore {
  constructor(filePath, fallback = {}) {
    this.filePath = filePath;
    this.fallback = fallback;
    this.cache = null;
  }

  async ensureFile() {
    await fs.mkdir(path.dirname(this.filePath), { recursive: true });
    try {
      await fs.access(this.filePath);
    } catch {
      await fs.writeFile(this.filePath, JSON.stringify(this.fallback, null, 2));
    }
  }

  async read() {
    if (this.cache) return this.cache;
    await this.ensureFile();
    const raw = await fs.readFile(this.filePath, 'utf8');
    this.cache = JSON.parse(raw || JSON.stringify(this.fallback));
    return this.cache;
  }

  async write(data) {
    this.cache = data;
    await this.ensureFile();
    await fs.writeFile(this.filePath, JSON.stringify(data, null, 2));
    return data;
  }
}

module.exports = {
  JsonStore,
};
