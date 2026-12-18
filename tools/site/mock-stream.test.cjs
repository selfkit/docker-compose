const assert = require("node:assert/strict");
const {readFileSync} = require("node:fs");
const {join} = require("node:path");
const {test} = require("node:test");
const vm = require("node:vm");
const path = join(__dirname, "../../site/assets/js/mock-stream.js");
const api = vm.runInNewContext(readFileSync(path, "utf8") + "\ndockMockStream", {
  TextDecoder, TextEncoder, setInterval, clearInterval
});
for (const protocol of ["openai", "claude"]) {
  test(protocol + " decodes Chinese/emoji with one-byte network chunks", () => {
    const input = "修改 Redis 端口 😃\n到 6380";
    let result = "";
    const parser = api.decode(protocol, text => { result += text; });
    for (const byte of new TextEncoder().encode(api.frames(protocol, input))) {
      parser.push(Uint8Array.of(byte));
    }
    assert.equal(parser.finish(), true);
    assert.equal(result, input);
  });
  test(protocol + " rejects missing terminal marker", () => {
    const parser = api.decode(protocol, () => {});
    const truncated = api.frames(protocol, "示例").split(/\r\n\r\n/).slice(0,-2).join("\r\n\r\n");
    parser.push(new TextEncoder().encode(truncated + "\r\n\r\n"));
    assert.equal(parser.finish(), false);
  });
}
test("flow cancels without completing", async () => {
  let received = 0;
  const stop = api.run("openai", "取消", {text: () => received++, done: () => received++});
  stop();
  await new Promise(resolve => setTimeout(resolve, 80));
  assert.equal(received, 0);
});
