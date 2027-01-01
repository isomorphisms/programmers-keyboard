# RP2040 samples for the remaining keypad layouts

This directory extends the existing RP2040/TinyUSB pattern without claiming that the remaining keypad PCBs have been routed. It builds one UF2 per currently unimplemented layout:

- Concept Separation
- Incantation Assistance
- Math
- Regular Expressions
- Several Pastebins
- Signals

The routed Movement board remains in `firmware/movement-rp2040`. The Programming `λ` proof remains on the separate `firmware/programming-lambda` branch; this directory does not replace either of them.

## Hardware assumption for these samples

The remaining layouts do not yet have checked-in PCB wiring, and the current Regex meaning list needs thirteen distinct actions. The sample therefore assumes one common diode-isolated 4×4 switch matrix:

- rows: GPIO0, GPIO1, GPIO2, GPIO3
- columns: GPIO4, GPIO5, GPIO6, GPIO7
- columns use RP2040 internal pull-ups
- one row at a time is driven low; inactive rows float
- each switch is wired from its column to the diode anode, with the diode cathode connected to its row, matching the routed Movement matrix direction
- a closed switch reads low on its column
- five consecutive 1 ms samples are required before a state change is accepted

This is **not** the routed Movement prototype pinout. Movement is 3×4 with rows GPIO0–GPIO2 and columns GPIO3–GPIO6. These UF2s are samples for breadboarding or later PCB work; do not flash one onto the Movement board and assume its physical key positions match.

All tables below use row-major matrix positions: position 0 is row 0/column 0, position 1 is row 0/column 1, position 4 is row 1/column 0, and so on. Unlisted positions do nothing. Where `Renderer.idr` already defines rows, the sample leaves unused column 3 positions empty so those rows remain recognizable inside the common 4×4 matrix.

## Concept Separation

The electrical positions remain independent of keycap width. The first six
contacts retain their earlier functions. In physical order, the top row uses
0, 1, 4, 5. The middle row uses 7, 2, 3, 6, 8. The thumb row uses 9 and 10,
one contact per bar. The two double-space switches each send two spaces, so
pressing both produces four without a chord recognizer.

| Position | Current meaning | Sample host encoding |
| ---: | --- | --- |
| 0 | QUAD SPACE | U+2001 EM QUAD via Linux `Ctrl+Shift+U 2001 Enter` |
| 1 | FOUR SPACES | four ASCII spaces |
| 2 | DOUBLE SPACE | two ASCII spaces |
| 3 | SINGLE SPACE | one ASCII space |
| 4 | INDENT | `Tab` |
| 5 | UNDERSCORE | `_` |
| 6 | DOUBLE SPACE (right) | two ASCII spaces |
| 7 | BEGIN TEXT | F23 → ␂ (U+2402) |
| 8 | END TEXT | F24 → ␃ (U+2403) |
| 9 | SPACE WITHIN NAME | `_` on a US layout |
| 10 | NEXT TOKEN | F22 → ␟ (U+241F) |

The large name key needs one press with no manual Shift. Its report and the
literal underscore report coincide on the wire. An application cannot recover
which switch produced that character. F22–F24 require a cooperating host.
The [sample editor](../../host/name-space.html) translates them only while
the source field has focus and the keys reach it unmodified. Its on-screen
Backspace is an editing convenience outside the sample switch map.
The three visible characters are Unicode control pictures. No control bytes,
command submission or stream EOF are sent by those switches.

`QUAD SPACE` is kept as a distinct semantic action from `FOUR SPACES`; this sample interprets the former as the Unicode EM QUAD rather than silently making the two keys identical.

## Incantation Assistance

The existing rendered layout is one row of three keys.

| Position | Current meaning | HID output |
| ---: | --- | --- |
| 0 | TAB / COMPLETE | `Tab` |
| 1 | FINISH INCANTATION | `Enter` |
| 2 | CHANT HISTORY | `Ctrl-R` |

## Math

The rendered Math layout has two rows of four faces, a third row with `⇒` and `⁻`, and a fourth row with `Σ`, `Λ`, `◥`, and `◣`. The text source gives the two comparison faces paired meanings, `< / ≤` and `> / ≥`. To preserve both meanings without inventing a tap/hold convention, the sample assumes each of those two faces is a two-contact rocker. Those extra contacts occupy matrix positions 10 and 11; they are not extra visible key faces. The five added faces use the remaining positions 9 and 12–15, filling the 4×4 matrix without displacing either rocker.

For a concrete SPDT implementation, the `< / ≤` rocker can put its common on column 2, with one throw going through a diode to row 1 (position 6) and the other through a diode to row 2 (position 10). The `> / ≥` rocker can do the same on column 3 for positions 7 and 11. Two electrically independent normally-open contacts are equivalent. In either case the diode anode is on the contact/column side and the cathode is on the row side.

Unicode operators use the same Linux Unicode-input approach as the existing Programming `λ` proof.

| Position | Current meaning | Sample host encoding |
| ---: | --- | --- |
| 0 | ADD | `+` |
| 1 | SUBTRACT | U+2212 `−` |
| 2 | MULTIPLY | U+00D7 `×` |
| 3 | DIVIDE | U+00F7 `÷` |
| 4 | EQUAL | `=` |
| 5 | NOT EQUAL | U+2260 `≠` |
| 6 | `<` contact of `< / ≤` | `<` |
| 10 | `≤` contact of `< / ≤` | U+2264 `≤` |
| 7 | `>` contact of `> / ≥` | `>` |
| 8 | FAT ARROW | U+21D2 `⇒` |
| 9 | SUPERSCRIPT MINUS | U+207B `⁻` |
| 11 | `≥` contact of `> / ≥` | U+2265 `≥` |
| 12 | CAPITAL SIGMA (singular-value diagonal) | U+03A3 `Σ` |
| 13 | CAPITAL LAMBDA (eigenvalue diagonal) | U+039B `Λ` |
| 14 | UPPER-RIGHT TRIANGLE | U+25E5 `◥` |
| 15 | LOWER-LEFT TRIANGLE | U+25E3 `◣` |

`⁻` is a separate superscript minus, not the ordinary U+2212 minus. `Σ` and `Λ` designate diagonal matrices in common decompositions; `◥` and `◣` serve as compact upper-/lower-triangular glyphs.

These new Unicode macros, like the existing ones, use Linux `Ctrl+Shift+U` hexadecimal input. Ordinary USB keyboard HID reports do not directly encode Unicode; Android and other hosts need a separately qualified input method or host binding. No physical keyboard or Android behavior is claimed here.

A final PCB can choose different matrix coordinates for the second rocker contacts without changing the semantic actions or encodings.

## Regular Expressions

The text definition, `Renderer.idr`, and the firmware now use the same thirteen meanings in the same row-major 4 + 4 + 4 + 1 arrangement. The firmware build checks that agreement before compiling the UF2, so changing any one of those three representations without updating the others fails CI.

This encoder targets PCRE2/Perl-like syntax on a US keyboard layout. The semantic names stay separate from that dialect choice.

| Position | Current meaning | Sample text |
| ---: | --- | --- |
| 0 | START OF LINE | `^` |
| 1 | END OF LINE | `$` |
| 2 | END OF SLURP | `\z` |
| 3 | maybe (ok if not?) | `?` |
| 4 | big capture (greedy) | `(.*)` |
| 5 | small capture (non greedy) | `(.*?)` |
| 6 | group of characters in exactly this order | `()` |
| 7 | any character from this list | `[]` |
| 8 | letter | `\p{L}` |
| 9 | number | `\d` |
| 10 | non weird character | `\w` |
| 11 | weird character | `\W` |
| 12 | incantation runes / control characters | `\p{Cc}` |

If another regex dialect is desired, change only these text encodings; the semantic names do not need to change.

## Several Pastebins

The existing rendered layout is 3×3. Column 3 of each sample matrix row is therefore unused.

The repository defines pastebin operations but not a universal host shortcut or daemon. Guessing clipboard shortcuts would change the meaning. The sample therefore emits otherwise-unused extended function-key usages for a host binding layer:

| Position | Current meaning | HID transport token |
| ---: | --- | --- |
| 0 | VIEW₁ | `F13` |
| 1 | VIEW₂ | `F14` |
| 2 | VIEW₃ | `F15` |
| 4 | REMEMBER₁ | `F16` |
| 5 | REMEMBER₂ | `F17` |
| 6 | REMEMBER₃ | `F18` |
| 8 | WRITE₁ | `F19` |
| 9 | WRITE₂ | `F20` |
| 10 | WRITE₃ | `F21` |

A host binding can then implement the actual three pastebins without changing firmware key identity.

## Signals

The existing rendered layout is two rows of three keys, so the second row begins at matrix position 4.

A USB keyboard cannot itself select an arbitrary process and call `kill(2)`. These samples therefore preserve each signal as a distinct HID transport token rather than pretending an ordinary keystroke universally means SIGTERM or SIGKILL.

| Position | Current meaning | Firmware behavior |
| ---: | --- | --- |
| 0 | QUIT PROGRAM — SIGINT | `F13` token |
| 1 | SLEEP PROGRAM — SIGTSTP | `F14` token |
| 2 | WAKE PROGRAM — SIGCONT | `F15` token |
| 4 | SHUTDOWN — SIGTERM `[hold]` | after 1 s hold, `F16` token |
| 5 | QUIT AND DUMP — SIGQUIT | `F17` token |
| 6 | KILL PROGRAM — SIGKILL `[guarded]` | after 2 s hold, `F18` token |

The final SIGKILL key is still expected to have a physical guard/cover. The 2 s software hold is additional sample protection, not a replacement for that hardware assumption. Host software must bind the tokens to the intended process and exact signals.

Because the Pastebins and Signals samples reuse some F13–F18 transport usages, host software that binds those tokens must distinguish the originating USB device rather than treating them as global keyboard shortcuts.

## Build all six UF2 files

Use Raspberry Pi Pico SDK 2.2.0 and the declared Arm embedded runtime. Build
the [pinned bare-metal ICK compiler](../ick-rp2040/README.md) first and set
`ICK_RP2040` to its installed `arm-none-eabi-gcc` driver before these commands:

```sh
export PICO_SDK_PATH=/path/to/pico-sdk
cmake -S firmware/keypad-samples-rp2040 -B build/keypad-samples-rp2040
cmake --build build/keypad-samples-rp2040 --parallel
```

Outputs:

```text
build/keypad-samples-rp2040/concept_separation_keypad.uf2
build/keypad-samples-rp2040/incantation_keypad.uf2
build/keypad-samples-rp2040/math_keypad.uf2
build/keypad-samples-rp2040/regex_keypad.uf2
build/keypad-samples-rp2040/pastebins_keypad.uf2
build/keypad-samples-rp2040/signals_keypad.uf2
```

The GitHub Actions workflow uploads those six files together as `keypad-samples-rp2040-uf2`.

## Prototype USB identities

The existing Programming `λ` proof already uses prototype identity `CAFE:4005`, so these samples use distinct prototype PIDs and product strings:

| Layout | Prototype VID:PID |
| --- | --- |
| Concept Separation | `CAFE:4010` |
| Incantation Assistance | `CAFE:4011` |
| Math | `CAFE:4012` |
| Regular Expressions | `CAFE:4013` |
| Several Pastebins | `CAFE:4014` |
| Signals | `CAFE:4015` |

These are development identities, not an allocated product VID/PID range. Allocate a proper USB identity before distributing a product.
