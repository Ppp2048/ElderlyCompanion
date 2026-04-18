import fs from 'node:fs';
import path from 'node:path';

export class JsonFileRepository<TRecord extends { id: string }> {
  constructor(private readonly filePath: string) {}

  list(): TRecord[] {
    this.ensure();
    return JSON.parse(fs.readFileSync(this.filePath, 'utf-8')) as TRecord[];
  }

  saveAll(records: TRecord[]) {
    this.ensure();
    fs.writeFileSync(this.filePath, JSON.stringify(records, null, 2));
  }

  upsert(record: TRecord) {
    const existing = this.list();
    const next = existing.filter((item) => item.id !== record.id);
    next.push(record);
    this.saveAll(next);
  }

  private ensure() {
    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    if (!fs.existsSync(this.filePath)) fs.writeFileSync(this.filePath, '[]');
  }
}
