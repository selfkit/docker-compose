const assert = require("node:assert/strict");
const {readFileSync} = require("node:fs");
const {join} = require("node:path");
const {test} = require("node:test");
const vm = require("node:vm");
const path = join(__dirname, "../../site/assets/js/ai-client.js");
const api = vm.runInNewContext(readFileSync(path, "utf8") + "\naiClient", {
  TextDecoder, TextEncoder, setInterval, clearInterval
});
for (const protocol of ["openai", "claude"]) {
  test(protocol + " decodes Chinese/emoji with one-byte network chunks", () => {
    const input = "修改 Redis 端口 😃\n到 6380";
    let result = "";
    const parser = api.decode(protocol, text => { result += text; });
    for (const byte of new TextEncoder().encode(frames(protocol, input))) {
      parser.push(Uint8Array.of(byte));
    }
    assert.equal(parser.finish(), true);
    assert.equal(result, input);
  });
  test(protocol + " rejects missing terminal marker", () => {
    const parser = api.decode(protocol, () => {});
    const truncated = frames(protocol, "示例").split(/\r\n\r\n/).slice(0,-2).join("\r\n\r\n");
    parser.push(new TextEncoder().encode(truncated + "\r\n\r\n"));
    assert.equal(parser.finish(), false);
  });
}
function frames(protocol, value) {
    const chunks = Array.from(value).join("").match(/[\s\S]{1,6}/gu) ?? []
    const event = message => "data: " + JSON.stringify(message) + "\r\n\r\n"
    if (protocol === "claude") {
      return chunks.map(text => event({type:"content_block_delta",delta:{type:"text_delta",text}})).join("") +
        event({type:"message_delta",delta:{stop_reason:"end_turn"}}) + event({type:"message_stop"})
    }
    return chunks.map(content => event({choices:[{delta:{content}}]})).join("") +
      event({choices:[{finish_reason:"stop"}]}) + "data: [DONE]\r\n\r\n"
  }
