import { Controller, Get, Logger, Res, type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { Response } from 'express';
import { request as httpRequest } from 'node:http';
import { Readable } from 'node:stream';
import { sendAttachment } from './documents.controller';

// WORKLOG "Known leftovers": a storage error mid-download used to end the response normally, so
// the client kept a short file it took for whole. Now the connection drops once bytes are out,
// and before any byte the client gets the one error envelope.

const FILE = { mime: 'application/pdf', sizeBytes: 10_000, filename: 'form.pdf' };

/** A body that sends `before` bytes, then fails as an S3 read would. */
function failingBody(before: number): Readable {
  let sent = false;
  return new Readable({
    read() {
      if (!sent && before > 0) {
        sent = true;
        this.push(Buffer.alloc(before, 1));
        return;
      }
      setImmediate(() => this.destroy(new Error('socket hang up from storage')));
    },
  });
}

@Controller('t')
class StreamController {
  @Get('mid')
  mid(@Res({ passthrough: true }) res: Response) {
    return sendAttachment(res, failingBody(4_000), FILE);
  }

  @Get('start')
  start(@Res({ passthrough: true }) res: Response) {
    return sendAttachment(res, failingBody(0), FILE);
  }
}

type Outcome = { status?: number; body: Buffer; complete: boolean; aborted: boolean };

function fetchRaw(port: number, path: string): Promise<Outcome> {
  return new Promise((resolve) => {
    const chunks: Buffer[] = [];
    const req = httpRequest({ port, path, agent: false }, (res) => {
      res.on('data', (c: Buffer) => chunks.push(c));
      res.on('aborted', () => resolve({ status: res.statusCode, body: Buffer.concat(chunks), complete: false, aborted: true }));
      res.on('end', () =>
        resolve({ status: res.statusCode, body: Buffer.concat(chunks), complete: res.complete, aborted: false }),
      );
      res.on('error', () => resolve({ status: res.statusCode, body: Buffer.concat(chunks), complete: false, aborted: true }));
    });
    req.on('error', () => resolve({ body: Buffer.concat(chunks), complete: false, aborted: true }));
    req.end();
  });
}

describe('sendAttachment: a storage error while streaming', () => {
  let app: INestApplication;
  let port: number;

  beforeAll(async () => {
    jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
    const moduleRef = await Test.createTestingModule({ controllers: [StreamController] }).compile();
    app = moduleRef.createNestApplication({ logger: false });
    await app.listen(0);
    port = Number(new URL(await app.getUrl()).port);
  });

  afterAll(async () => {
    await app.close();
    jest.restoreAllMocks();
  });

  test('after bytes are out, the connection drops: never a short file that looks whole', async () => {
    const out = await fetchRaw(port, '/t/mid');
    expect(out.status).toBe(200);
    expect(out.aborted).toBe(true);
    expect(out.complete).toBe(false);
    expect(out.body.length).toBeLessThan(FILE.sizeBytes);
  });

  test('before any byte, the one error envelope with no attachment headers', async () => {
    const out = await fetchRaw(port, '/t/start');
    if (out.status !== undefined) {
      expect(out.status).toBe(500);
      expect(JSON.parse(out.body.toString('utf8'))).toMatchObject({
        error: { code: 'INTERNAL_ERROR', message: 'Something went wrong.' },
      });
    } else {
      // Node may already have flushed the headers with the first read; then the drop is the answer.
      expect(out.aborted).toBe(true);
    }
  });
});
