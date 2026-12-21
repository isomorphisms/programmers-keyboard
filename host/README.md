# Command fields on the host

The [original navigation branch](https://github.com/isomorphisms/programmers-keyboard/commit/7a7dedb91559d7a9cbe16bd949ee80f3c4b50b02)
records names for operations. [Issue 8](https://github.com/isomorphisms/programmers-keyboard/issues/8)
assigns exact options, examples and questions different jobs. The
[follow-up discussion](https://github.com/isomorphisms/programmers-keyboard/issues/8#issuecomment-7178298996)
asks for help without disturbing a pending command.

This experiment runs those operations through a single Grease D editing
session. The firmware's [existing Tab, Enter and history actions](../firmware/keypad-samples-rp2040/README.md#incantation-assistance)
remain separate. In particular, CLOSE DELIMITERS only accepts a verified
suffix. FINISH INCANTATION means submit and is rejected by this adapter.
Neither layout nor HID encoding is part of this patch.

## Trying the editor

Use the accompanying command-fields patch for
[Grease D](https://github.com/dilapidated-shed/oils/tree/41f6e233d41c098095bbd95b77b27ac0649fa7fc/ysh/d).
It includes the editor, the primary call spelling `name ↦ value` and the
new typed `write` options. Launch the patched executable with `--edit`
for a terminal session. Enter `write red blue` and try the actions in
the second column.

| Semantic event | Native action | Result |
| --- | --- | --- |
| SHOW ARGUMENTS / FLAGS | `options` | Offer `sep end json j8 n`. |
| NAMED ARGUMENT:sep | `named:sep` | Open a named field or select an existing value. |
| ASK ABOUT CURRENT FIELD | `ask` | Explain what goes between the words. |
| REPLACE FIELD:', ' | `replace:', '` | Fill in the quoted separator. |
| ASK ABOUT TOOL | `ask-tool` | Explain the declared interface, including used options. |
| EXAMPLES | `examples` | Show a maintained example when one exists. |
| START INCANTATION | `start` | Move to the statement's first byte. |
| NEXT FIELD | `next` | Select `red`. |
| PREVIOUS FIELD | `prev` | Select `write`. |
| END INCANTATION | `end` | Move past the closing parenthesis. |
| UNDO | `undo` | Undo the replacement. Inquiries and navigation stay out of the edit history. |

The language treats a typed separator as a string and a switch as a
Boolean. It still distinguishes immediate application from building a
function, as proposed in [the composition note](../notes/composition-and-piping.txt).
The trial editor does not translate these operations into key sequences.

## Replaying semantic events

[command-fields.grease](command-fields.grease) takes the patched Grease D
executable's absolute path, a source string, a UTF-8 byte cursor or `end`,
then one argument per event. A payload follows the first colon. Later
colons belong to the payload. Events also include SHOW, OPTIONS,
ADD WORD, ASK with a question, and CLOSE DELIMITERS. The adapter passes
the source as data and emits the native TSV responses unchanged. Each
row contains status, cursor, selected byte range (two columns), field kind,
owner, parameter name, buffer and explanation. A rejected edit reports
`refused` and keeps the previous source and focus.

[check-command-fields.grease](check-command-fields.grease) takes just
the absolute path to the patched executable. Run both scripts with that
same executable. The check builds a command from empty input, tests
positions and undo, distinguishes tool help from field help, closes a
nested unfinished JSON call and verifies rejection of submission.

The terminal and replay driver exercise host behavior. They give no
evidence about typing speed, physical devices or ease of use. ASK is
limited to local descriptions and a few tasks. External commands with
no declared interface report `unknown`.
