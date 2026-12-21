import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

function read(path) {
  return readFileSync(new URL(path, import.meta.url), "utf8");
}

// Run the very same parser that ships in the offline page.
const page = read("./name-space.html");
const grammar = page.match(/<script id="grammar">([\s\S]+?)<\/script>/)[1];
const { read_tokens, spelling, host_keys } = Function(grammar + "\nreturn {read_tokens, spelling, host_keys};")();

test("space within a name continues it, next token ends it", () => {
  const name = ["buffer", "capacity", "in", "bytes"].join(spelling.space_within_name);
  assert.deepEqual(read_tokens(name + spelling.next_token + "used"), [
    {kind:"name", value:"buffer_capacity_in_bytes"},
    {kind:"boundary", value:"␟"},
    {kind:"name", value:"used"}
  ]);
  assert.deepEqual(read_tokens("buffer capacity").map(token => token.kind), ["name","spacing","name"]);
});

test("ordinary spacing retains its exact characters", () => {
  const spaces = [" ", "  ", "    ", "\t", "\v", "\u2001", "\n"];
  for (const value of spaces) assert.deepEqual(read_tokens(value), [{kind:"spacing",value}]);
  assert.equal(spelling.double_space.repeat(2), "    ");
});

test("literal text can contain quote runs, apparent EOF and an explicit word boundary", () => {
  for (const value of ["", "' \"\"\" \nEOF\n\t  \v␟␂", "␃", "a␃␃z", "a\\b"]) {
    const source = spelling.begin_text + value.replaceAll("␃","␃␃") + spelling.end_text;
    assert.deepEqual(read_tokens(source + "after"), [{kind:"text",value},{kind:"name",value:"after"}]);
  }
  for (const damaged of ["␃", "␂EOF", "␂a␃␃"]) assert.equal(read_tokens(damaged)[0].kind, "error");
});

test("switch map keeps existing positions and connects the host bindings", () => {
  const firmware = read("../firmware/keypad-samples-rp2040/main.c")
    .split("#if KEYPAD_LAYOUT == LAYOUT_CONCEPT_SEPARATION")[1].split("#elif")[0];
  const map = firmware.split("keymap[KEY_COUNT]")[1];
  const switches = [...map.matchAll(/BIND\((\w+)\)|UNUSED_BINDING/g)].map(match => match[1]);
  assert.deepEqual(switches, ["macro_quad_space","macro_four_spaces","macro_double_space",
    "macro_single_space","macro_indent","macro_underscore","macro_double_space",
    "begin_text","end_text","space_within_name","next_token", ...Array(5).fill(undefined)]);
  function encoding(name) {
    return firmware.split(name + "[]")[1].split("};")[0].split("{").slice(2).join("{").replace(/\s/g,"");
  }
  assert.equal(encoding("space_within_name"), "KEYBOARD_MODIFIER_LEFTSHIFT,HID_KEY_MINUS},");
  assert.equal(encoding("macro_underscore"), encoding("space_within_name"));
  assert.deepEqual(host_keys, {F22:"next_token",F23:"begin_text",F24:"end_text"});
  for (const [key, action] of Object.entries(host_keys)) {
    assert.equal(encoding(action), "0,HID_KEY_" + key + "}");
  }
});

test("the large name key has its own physical place in the rendered thumb row", () => {
  const drawing = read("../pictures of the keypads/concept separation _.svg");
  const faces = drawing.split('<rect x="').slice(1).map(part => ({
    width: Number(part.match(/width="(\d+)"/)[1]),
    row: Number(part.match(/y="(\d+)"/)[1]),
    lines: [...part.matchAll(/<text [^>]*>(.*?)<\/text>/g)].map(match=>match[1])
  }));
  const list = read("../concept separation _.txt").split("\n").slice(2)
    .filter(Boolean).map(line => line.replace(/^[↹_]  /,""));
  assert.deepEqual(faces.map(face=>face.lines.join(" ").replace(/ (buffer_capacity_in_bytes|end this name)$/, "")), list);
  assert.deepEqual(list.slice(4,9), ["BEGIN TEXT","DOUBLE SPACE","SINGLE SPACE","DOUBLE SPACE","END TEXT"]);
  const [name, next] = faces.slice(-2);
  assert.equal(name.lines[0],"SPACE WITHIN NAME");
  assert.equal(name.row,next.row);
  assert.ok(name.row > faces[8].row);
  assert.ok(name.width >= 3 * faces[6].width && next.width >= 2 * faces[6].width);
  assert.ok(name.width > next.width);
});
