const assert = require("node:assert/strict");
const {readFileSync} = require("node:fs");
const {join} = require("node:path");
const {test} = require("node:test");
const vm = require("node:vm");
const path = join(__dirname, "../../site/assets/js/ai-client.js");
const api = vm.runInNewContext(readFileSync(path, "utf8") + "\naiClient", {
  TextDecoder, URL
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

test("OpenAI accepts a host, versioned base or full endpoint",()=>{
  for(const suffix of ["","/v1/","/v1/chat/completions"]){
    assert.equal(api.endpoint("openai","https://example.org"+suffix),"https://example.org/v1/chat/completions");
  }
  assert.equal(api.endpoint("openai","https://example.org/custom/v1"),"https://example.org/custom/v1/chat/completions");
  assert.equal(api.endpoint("claude","https://example.org/v1/messages"),"https://example.org/v1/messages");
});

test("rejects remote HTTP and credentials embedded in URLs",()=>{
  for(const value of ["http://example.org","https://name:key@example.org","https://example.org?key=test"]){
    assert.throws(()=>api.endpoint("openai",value));
  }
});

test("does not mark a truncated or failed generation as complete",()=>{
  for(const [data,reason] of [[{choices:[{finish_reason:"length"}]},/上限/],[{error:{message:"quota"}} ,/quota/]]){
    const parser=api.decode("openai",()=>{});
    assert.throws(()=>parser.push(new TextEncoder().encode("data: "+JSON.stringify(data)+"\n\n")),reason);
  }
});

const history = vm.runInNewContext(readFileSync(join(__dirname,"../../site/assets/js/ai-history.js"),"utf8")+"\naiHistory");
test("repeat references use the last successful snapshot and include edited files",()=>{
  const first={path:"a",text:"old value"},edited={path:"a",text:"new value"};
  const turns=[];
  turns.push({...history.turn(turns,"解释",[first]),done:true,a:"回答"});
  turns.push({...history.turn(turns,"追问",[first]),done:true,a:"答案"});
  assert.equal(turns[1].files.length,0);
  turns.push({...history.turn(turns,"中止",[edited]),error:"stopped"});
  const current=history.turn(turns,"重读",[edited]);
  assert.equal(current.files[0].text,"new value");
  const data=JSON.stringify(history.messages(turns,current));
  assert.equal(data.match(/old value/g).length,1);
  assert.equal(data.match(/new value/g).length,1);
  assert.ok(!data.includes("中止"));
});
