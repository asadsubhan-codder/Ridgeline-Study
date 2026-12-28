import type { CheckQuestion } from './check-kit';

/** Short label above the problem. Keep the method hidden. */
export type Figure =
  | { type: 'divider'; supply: string; top: string; bottom: string; out?: string; load?: string }
  | { type: 'npn'; supply: string; base: string; load: string; input: string; emitter?: string };
export interface Puzzle extends CheckQuestion { kind: string; figure?: Figure }
export interface PuzzleSet { ladder: readonly { id: string; first: Puzzle; again: Puzzle }[]; prove: readonly Puzzle[] }

const number = (label: string, value: number) => ({ label, value });
const choice = (label: string, value: string, options: readonly string[]) => ({ label, value, options });

export const sensorPuzzles: Record<'divider' | 'ldr' | 'transistor' | 'part-kinds' | 'pot', PuzzleSet> = {
  "divider": {
    ladder: [
      {
        id: "swap",
        first: {
          kind: "Swap the parts",
          figure: { type: "divider", supply: "12 V", top: "3 kΩ", bottom: "1 kΩ", out: "Output" },
          prompt: "Swap the two resistors. Predict the new output voltage, measured from the join to ground.",
          parts: [
            number("New output (V)", 9),
            choice("Why?", "The larger drop is now below the join", ["The larger drop always appears at the output", "The first resistor uses up most of the current", "The larger drop is now below the join"]),
          ],
          solution: [
            "The meter spans the lower resistor.",
            "After the swap it spans three of four equal shares. 12 × 3 ÷ 4 = 9 V.",
            "The larger drop was already there, but above the join.",
          ].join('\n'),
        },
        again: {
          kind: "Move a probe",
          figure: { type: "divider", supply: "10 V", top: "4 kΩ", bottom: "1 kΩ", out: "Output" },
          prompt: "Leave the black lead at the join. Move the red lead from the supply to ground. Keep the resistors in place.",
          parts: [
            number("New signed reading (V)", -2),
            choice("What changed?", "Both the span and the polarity", ["Both the span and the polarity", "Only the sign of the reading", "Only the current through the top part"]),
          ],
          solution: [
            "A meter reads red minus black.",
            "The join sits at 10 ÷ 5 = 2 V. Ground minus 2 gives −2 V.",
            "Negating the old 8 V would mean swapping both probes.",
          ].join('\n'),
        },
      },
      {
        id: "scale",
        first: {
          kind: "Compare builds",
          figure: { type: "divider", supply: "6 V", top: "2 kΩ", bottom: "4 kΩ", out: "Output" },
          prompt: "A second board has ten times both resistance values. Both have the supply shown. Compare the second board with the first.",
          parts: [
            number("Second output (V)", 4),
            number("Second supply current (mA)", 0.1),
            choice("Why?", "The ratio stays fixed but the total grows", ["The same voltage means the same current", "The ratio stays fixed but the total grows", "Bigger parts each take ten times the voltage"]),
          ],
          solution: [
            "The share sets voltage and the total limits current.",
            "Four of six shares still give 4 V. Now 6 V ÷ 60 kΩ = 0.1 mA.",
            "Equal outputs can hide different battery drains.",
          ].join('\n'),
        },
        again: {
          kind: "Check a claim",
          figure: { type: "divider", supply: "8 V", top: "1 kΩ", bottom: "3 kΩ", out: "Output" },
          prompt: "A builder doubles the supply and doubles both resistances. She expects every meter reading to stay the same.",
          parts: [
            number("New current (mA)", 2),
            number("New output (V)", 12),
            choice("What survives the change?", "Current stays fixed as voltage and resistance scale", ["The output stays fixed because the ratio stays fixed", "Current stays fixed as voltage and resistance scale", "Each voltage drop stays fixed because current does"]),
          ],
          solution: [
            "Current depends on supply divided by resistance.",
            "16 ÷ 8 = 2 mA. That current through 6 kΩ drops 12 V.",
            "The fraction stays the same, but the supply doubles.",
          ].join('\n'),
        },
      },
      {
        id: "target",
        first: {
          kind: "Set a reference",
          figure: { type: "divider", supply: "9 V", top: "?", bottom: "2 kΩ", out: "Output" },
          prompt: "A sensor needs exactly 3 V at the join and draws no current. Fit the missing part.",
          parts: [
            number("Top resistance (kΩ)", 4),
            choice("Why that size?", "It must drop twice the lower voltage", ["It must take twice the lower current", "It must drop twice the lower voltage", "It must match the lower resistance"]),
          ],
          solution: [
            "Both parts carry the same current.",
            "The top drops 9 − 3 = 6 V, twice 3 V. Use twice 2 kΩ, or 4 kΩ.",
            "Equal parts would split 9 V in half.",
          ].join('\n'),
        },
        again: {
          kind: "Restore a label",
          figure: { type: "divider", supply: "? V", top: "6 kΩ", bottom: "2 kΩ", out: "Output" },
          prompt: "The label fell off the supply. A meter across the top reads 9 V with its red lead on the supply. Find the original supply setting.",
          parts: [
            number("Supply (V)", 12),
            choice("How big is the drop this meter does not see?", "A third of the 9 V", ["Two thirds of the 9 V", "A third of the 9 V", "Zero, it already sees the whole supply"]),
          ],
          solution: [
            "The drops follow the resistance ratio.",
            "The lower part drops 9 ÷ 3 = 3 V. Add it back for 12 V.",
            "The top reading alone leaves out the bottom drop.",
          ].join('\n'),
        },
      },
      {
        id: "break",
        first: {
          kind: "Find the fault",
          figure: { type: "divider", supply: "5 V", top: "2 kΩ", bottom: "3 kΩ", out: "Output" },
          prompt: "One resistor broke open. The join reads 5 V to ground. The supply still works.",
          parts: [
            choice("Broken part", "Bottom resistor", ["Top resistor", "Neither resistor", "Bottom resistor"]),
            number("Supply current (mA)", 0),
            choice("Why?", "An intact top drops nothing without current", ["The lower part now conducts like a wire", "The meter supplies the missing current", "An intact top drops nothing without current"]),
          ],
          solution: [
            "An open path stops the series current.",
            "At 0 mA the intact top drops 0 V, leaving 5 V at the join.",
            "A broken top would leave the join tied to ground.",
          ].join('\n'),
        },
        again: {
          kind: "Same symptom",
          figure: { type: "divider", supply: "6 V", top: "3 kΩ", bottom: "3 kΩ", out: "Output" },
          prompt: "The join reads zero. Either the top broke open or a stray wire bridges the bottom. The supply delivers 2 mA.",
          parts: [
            choice("Fault", "Wire across the bottom", ["Wire across the bottom", "Open top", "Both faults together"]),
            number("Drop across top (V)", 6),
            choice("Deciding clue", "Current still has a complete path", ["Zero output always means zero current", "The top must be bypassed too", "Current still has a complete path"]),
          ],
          solution: [
            "A wire can carry current at zero drop.",
            "2 mA × 3 kΩ = 6 V across the top. The wire takes the rest, 0 V.",
            "An open top would stop the measured current.",
          ].join('\n'),
        },
      },
      {
        id: "load",
        first: {
          kind: "Plug it in",
          figure: { type: "divider", supply: "6 V", top: "2 kΩ", bottom: "2 kΩ", out: "Output", load: "2 kΩ" },
          prompt: "A display acts like the load shown. Before plugging it in you measured 3 V. Predict the connected reading.",
          parts: [
            number("Connected output (V)", 2),
            choice("Why does it change?", "The lower paths share both ends", ["The lower paths share both ends", "The display adds another series drop", "The display takes current left over by the bottom"]),
          ],
          solution: [
            "The two paths to ground are parallel.",
            "Two equal 2 kΩ paths act like 1 kΩ. The join gets 6 ÷ 3 = 2 V.",
            "The top now carries both branch currents.",
          ].join('\n'),
        },
        again: {
          kind: "Hidden load",
          figure: { type: "divider", supply: "12 V", top: "3 kΩ", bottom: "12 kΩ", out: "Output", load: "?" },
          prompt: "A mystery load pulls the join down to 6 V. It acts like a resistor. Find its value.",
          parts: [
            number("Load (kΩ)", 4),
            choice("How does current split here?", "The load takes more than the bottom part", ["The bottom part takes it all", "The load takes more than the bottom part", "The two lower paths share it equally"]),
          ],
          solution: [
            "Find the current in the top, then see how much of it the bottom part can take.",
            "The top carries 6 ÷ 3 = 2 mA. The bottom takes 6 ÷ 12 = 0.5 mA.",
            "The other 1.5 mA goes through the load, so it is 6 ÷ 1.5 = 4 kΩ.",
            "Both lower paths have the same voltage, so the smaller resistance takes more current.",
          ].join('\n'),
        },
      },
      {
        id: "budget",
        first: {
          kind: "Pick a board",
          figure: { type: "divider", supply: "12 V", top: "?", bottom: "?", out: "Output" },
          prompt: "A scoreboard input draws no current. It needs 4 V. The divider may draw at most 1.5 mA. Choose the only suitable pair, top first.",
          parts: [
            choice("Pair", "Eight and four kilohms", ["Eight and four kilohms", "Four and two kilohms", "Four and eight kilohms"]),
            number("Supply current (mA)", 1),
            choice("Why reject the smallest total?", "It drains too much current", ["It makes too little voltage", "It drains too much current", "It puts the bigger drop below the join"]),
          ],
          solution: [
            "Check the voltage share and the current separately.",
            "The bottom needs one third. Both 8 over 4 and 4 over 2 work for voltage.",
            "12 ÷ 12 = 1 mA, but 12 ÷ 6 = 2 mA.",
          ].join('\n'),
        },
        again: {
          kind: "Change a setting",
          figure: { type: "divider", supply: "10 V", top: "2 kΩ", bottom: "3 kΩ", out: "Output" },
          prompt: "Keep the top part. Replace the bottom so the join reaches at least 4 V while supply current stays at or below 2.5 mA. Use the smallest possible resistance.",
          parts: [
            number("New bottom (kΩ)", 2),
            choice("What happens just below that value?", "Only the current limit fails", ["Both limits fail", "Only the current limit fails", "Only the voltage limit fails"]),
          ],
          solution: [
            "Check each limit by itself, then keep the stricter one.",
            "Current: 10 V ÷ 2.5 mA = 4 kΩ in total, so the bottom needs at least 2 kΩ. That gives 5 V, which is enough.",
            "Voltage alone would allow about 1.33 kΩ, so just below 2 kΩ only the current limit fails.",
          ].join('\n'),
        },
      },
    ],
    prove: [
      {
        kind: "Check the log",
        figure: { type: "divider", supply: "? V", top: "2 kΩ", bottom: "3 kΩ", out: "Output" },
        prompt: "A log says the join was at 6 V and the supply gave 3 mA. Trust the join reading and the resistor labels. Correct the log.",
        parts: [
          number("Actual supply current (mA)", 2),
          number("Supply (V)", 10),
          choice("Why reject the log?", "Three milliamps would put nine volts at the join", ["The top consumes one milliamp before the join", "The bottom carries only half the supply current", "Three milliamps would put nine volts at the join"]),
        ],
        solution: [
          "The join reading spans the 3 kΩ part.",
          "6 ÷ 3 = 2 mA through both. The supply gives 2 × 5 = 10 V.",
          "There is no branch to take a spare milliamp.",
        ].join('\n'),
      },
      {
        kind: "Repair the balance",
        figure: { type: "divider", supply: "8 V", top: "?", bottom: "6 kΩ", out: "Output", load: "3 kΩ" },
        prompt: "With the load plugged in, choose the top resistance for a 4 V output.",
        parts: [
          number("Top (kΩ)", 2),
          choice("After unplugging the load", "Output rises", ["Output rises", "Output falls", "Output stays at half supply"]),
        ],
        solution: [
          "Balance the top against both paths to ground.",
          "At 4 V the bottom takes 4 ÷ 6 = 0.67 mA and the load takes 4 ÷ 3 = 1.33 mA. That is 2 mA through the top.",
          "The top drops the other 4 V, so it is 4 ÷ 2 = 2 kΩ.",
          "Unplugging leaves 6 kΩ below, so the lower share grows.",
        ].join('\n'),
      },
      {
        kind: "New battery",
        figure: { type: "divider", supply: "6 V", top: "1 kΩ", bottom: "2 kΩ", out: "Output" },
        prompt: "A replacement supply gives 9 V. Keep the bottom resistor and preserve the original join voltage.",
        parts: [
          number("Replacement top (kΩ)", 2.5),
          choice("What must stay fixed?", "Current in the lower resistor", ["The fraction of supply at the join", "The total series resistance", "Current in the lower resistor"]),
        ],
        solution: [
          "The same lower voltage across the same part fixes current.",
          "Originally 6 ÷ 3 = 2 mA and the join is at 4 V.",
          "The new top must drop 5 V at 2 mA, so use 2.5 kΩ. Keeping the ratio would give 6 V.",
        ].join('\n'),
      },
      {
        kind: "Two test points",
        figure: { type: "divider", supply: "10 V", top: "3 kΩ", bottom: "2 kΩ", out: "Output" },
        prompt: "A second divider on the same supply has the two values reversed. Put red on the first join and black on the second. The grounds are connected.",
        parts: [
          number("Meter (V)", -2),
          choice("Why this sign?", "The black point is higher", ["The red point is higher", "Both points share ground so they match", "The black point is higher"]),
        ],
        solution: [
          "Compare both points to the same ground.",
          "The first is at 4 V and the second at 6 V. Red minus black gives −2 V.",
          "A shared ground need not mean equal outputs.",
        ].join('\n'),
      },
    ],
  },
  "ldr": {
    ladder: [
      {
        id: "shadow",
        first: {
          kind: "Block the beam",
          figure: { type: "divider", supply: "5 V", top: "4 kΩ", bottom: "LDR", out: "Output" },
          prompt: "A ball shades the lower LDR. It changes from 1 kΩ to 16 kΩ. Predict the new output.",
          parts: [
            number("Shaded output (V)", 4),
            choice("Why?", "The lower part takes a larger share", ["The LDR generates extra voltage in shade", "Less current means every drop shrinks", "The lower part takes a larger share"]),
          ],
          solution: [
            "Shade raises the lower resistance.",
            "It now gets 16 of 20 shares, giving 4 V.",
            "Current falls, but the top drop shrinks to 1 V, leaving more below.",
          ].join('\n'),
        },
        again: {
          kind: "Aim a lamp",
          figure: { type: "divider", supply: "6 V", top: "LDR", bottom: "3 kΩ", out: "Output" },
          prompt: "The upper LDR falls from 9 kΩ to 1 kΩ under a lamp. A friend says the output must fall too.",
          parts: [
            number("Lit output (V)", 4.5),
            choice("What happened?", "The fixed part carries more current", ["The fixed part carries more current", "The LDR supplies its own current", "The smaller top takes more voltage"]),
          ],
          solution: [
            "The fixed part sees the join voltage.",
            "6 ÷ 4 = 1.5 mA. Through 3 kΩ that gives 4.5 V.",
            "The drop that falls is above the join.",
          ].join('\n'),
        },
      },
      {
        id: "bands",
        first: {
          kind: "Inside the sensor",
          prompt: "A lamp shines on a disconnected LDR. Its photons have enough energy to free electrons. Explain why a resistance test would now give a lower reading.",
          parts: [
            choice("Starting band", "Valence band", ["Conduction band", "Band gap", "Valence band"]),
            choice("Destination", "Conduction band", ["Band gap", "Conduction band", "Valence band"]),
            choice("Reason", "More mobile charges can carry current", ["More mobile charges can carry current", "Light turns the part into a battery", "The gap fills up with stored current"]),
          ],
          solution: [
            "Light can lift electrons out of the valence band.",
            "They cross the band gap into the conduction band, increasing the mobile charge count.",
            "The gap is an energy interval, not a place to park electrons.",
          ].join('\n'),
        },
        again: {
          kind: "Try another colour",
          prompt: "In a simple LDR model each electron can absorb one photon at a time. The band gap is 2.2 units of energy. A red photon carries 1.8 units and a blue photon carries 2.7. The red lamp is twice as bright as the blue one. Which lamp can free valence electrons? Ignore heating.",
          parts: [
            choice("Lamp that works", "Only the blue one", ["Only the red one", "Only the blue one", "Either one"]),
            choice("Why?", "One photon must bridge the gap", ["Two red photons add up to enough", "One photon must bridge the gap", "Red photons push current through the leads"]),
          ],
          solution: [
            "An electron needs 2.2 units in one jump to reach the conduction band.",
            "Blue gives 2.7, which is enough. Red gives 1.8, which is not.",
            "A brighter red lamp only sends more photons that are each too weak.",
          ].join('\n'),
        },
      },
      {
        id: "threshold",
        first: {
          kind: "Set the trip point",
          figure: { type: "divider", supply: "6 V", top: "5 kΩ", bottom: "LDR", out: "Output" },
          prompt: "A controller changes state at 2 V. At what LDR resistance does it switch? What would more light do just then?",
          parts: [
            number("LDR (kΩ)", 2.5),
            choice("More light", "Output goes below two volts", ["Output goes below two volts", "Output goes above two volts", "Output holds at two volts"]),
          ],
          solution: [
            "At the boundary the lower drop is half the upper drop.",
            "The top drops 4 V. Half of 5 kΩ is 2.5 kΩ.",
            "More light shrinks the lower share. The controller does not hold it fixed.",
          ].join('\n'),
        },
        again: {
          kind: "Choose the partner",
          figure: { type: "divider", supply: "5 V", top: "LDR", bottom: "?", out: "Output" },
          prompt: "A beam sensor should give 4 V when its LDR is 2 kΩ. Pick the fixed part. Then shade the sensor.",
          parts: [
            number("Fixed part (kΩ)", 8),
            choice("Why does the reading change in shade?", "The top takes a larger share", ["The bottom resistance increases", "The top takes a larger share", "The supply gets weaker"]),
          ],
          solution: [
            "The fixed part needs four times the top drop.",
            "The top has 1 V, so use 4 × 2 = 8 kΩ below.",
            "Shade raises the top resistance and lowers output. The fixed part stays fixed.",
          ].join('\n'),
        },
      },
      {
        id: "missing",
        first: {
          kind: "Simplify the board",
          figure: { type: "divider", supply: "5 V", top: "LDR", bottom: "10 kΩ", out: "Output" },
          prompt: "Someone replaces the fixed part with a wire. The LDR ranges from 2 MΩ to 250 Ω. Find the highest supply current and judge the output.",
          parts: [
            number("Peak current (mA)", 20),
            choice("What will the join do?", "Stay grounded in all light", ["Follow the light as before", "Stay at supply voltage", "Stay grounded in all light"]),
          ],
          solution: [
            "A wire fixes the join at ground.",
            "Bright light gives the least resistance. 5 ÷ 250 = 0.02 A, or 20 mA.",
            "Current still changes, but the wire cannot develop a voltage.",
          ].join('\n'),
        },
        again: {
          kind: "Loose lead",
          figure: { type: "divider", supply: "9 V", top: "3 kΩ", bottom: "LDR", out: "Output" },
          prompt: "The fixed resistor comes out and leaves a gap. The LDR stays connected to ground. It measures 300 Ω in sunlight and 2 MΩ in darkness.",
          parts: [
            number("Dark output (V)", 0),
            choice("Why?", "There is no feed from the supply", ["The dark LDR becomes a perfect open", "Light alone supplies the divider voltage", "There is no feed from the supply"]),
          ],
          solution: [
            "Even in darkness the lower path has finite resistance.",
            "No supply current means zero drop across the LDR, so the join reads 0 V.",
            "A large resistance alone cannot create a voltage.",
          ].join('\n'),
        },
      },
      {
        id: "protection",
        first: {
          kind: "Protect a lamp",
          figure: { type: "divider", supply: "8 V", top: "Fixed + LDR", bottom: "LED 2 V", out: "Top of the LED" },
          prompt: "All parts are in series. The forward LED drops 2 V and allows 15 mA. The LDR ranges from 200 Ω to 1 MΩ. Find the smallest extra fixed resistance.",
          parts: [
            number("Fixed part (Ω)", 200),
            choice("Which condition sets it?", "Bright light gives maximum current", ["Darkness gives maximum current", "The average resistance sets safety", "Bright light gives maximum current"]),
          ],
          solution: [
            "Design for the least series resistance.",
            "6 V ÷ 0.015 A = 400 Ω total. The LDR guarantees 200 Ω, leaving 200 Ω extra.",
            "Its dark value offers no protection in sunlight.",
          ].join('\n'),
        },
        again: {
          kind: "Check a substitution",
          figure: { type: "divider", supply: "5 V", top: "100 Ω + LDR", bottom: "LED 2 V", out: "Top of the LED" },
          prompt: "The forward LED drops 2 V and allows 10 mA. A replacement LDR can reach 100 Ω in sunlight. The original could go no lower than 300 Ω. Keep the fixed part shown.",
          parts: [
            number("New peak (mA)", 15),
            choice("Verdict", "Unsafe because the minimum total fell", ["Safe because the fixed part is still present", "Unsafe because the minimum total fell", "Safe because both sensors reach high resistance in darkness"]),
          ],
          solution: [
            "A fixed part only helps enough if it is large enough.",
            "The new minimum is 100 + 100 = 200 Ω. 3 ÷ 200 gives 15 mA.",
            "That exceeds 10 mA even with the fixed part.",
          ].join('\n'),
        },
      },
      {
        id: "range",
        first: {
          kind: "Tune the detector",
          figure: { type: "divider", supply: "6 V", top: "?", bottom: "LDR", out: "Output" },
          prompt: "The LDR is 1 kΩ in light and 9 kΩ in shade. The scorekeeper needs at most 2 V in light and at least 4 V in shade. Choose among the parts below.",
          parts: [
            choice("Top part", "Three kilohms", ["One kilohm", "Three kilohms", "Nine kilohms"]),
            number("Shade output (V)", 4.5),
            choice("Why reject the largest?", "It pulls the shade reading too low", ["It pulls the shade reading too low", "It pushes the lit reading too high", "It makes the sensor generate voltage"]),
          ],
          solution: [
            "Both readings must pass.",
            "With 3 kΩ the readings are 6 × 1 ÷ 4 = 1.5 V and 6 × 9 ÷ 12 = 4.5 V.",
            "A 1 kΩ top gives 3 V in light. A 9 kΩ top gives 3 V in shade.",
          ].join('\n'),
        },
        again: {
          kind: "Read the traces",
          figure: { type: "divider", supply: "8 V", top: "LDR", bottom: "4 kΩ", out: "Output" },
          prompt: "The output is 2 V with the beam blocked and 6 V with it clear. Find the LDR’s resistance when it is blocked. Then compare it with its resistance when clear.",
          parts: [
            number("Blocked resistance (kΩ)", 12),
            choice("Blocked divided by clear", "Nine", ["Three", "Four", "Nine"]),
            choice("Why?", "The two voltage drops trade places", ["The current stays fixed", "The LDR drop alone sets resistance", "The two voltage drops trade places"]),
          ],
          solution: [
            "Use the ratio of the two drops in each state.",
            "Blocked gives 6 V above and 2 V below, so the LDR is 3 × 4 = 12 kΩ.",
            "Clear gives one third of 4 kΩ. Three divided by one third is nine, not three.",
          ].join('\n'),
        },
      },
    ],
    prove: [
      {
        kind: "Sunlight test",
        figure: { type: "divider", supply: "10 V", top: "1 kΩ", bottom: "LDR", out: "Output" },
        prompt: "In sunlight the join reads 2 V. A friend says the LDR has failed because yesterday it measured 2 MΩ in a drawer.",
        parts: [
          number("Sunlit resistance (Ω)", 250),
          choice("Judgment", "The readings fit a working LDR", ["The readings fit a working LDR", "The sunlight reading proves a short", "The drawer reading proves a broken wire"]),
        ],
        solution: [
          "Light can reduce resistance from megaohms to hundreds of ohms.",
          "The top drops 8 V, giving 8 mA. The bottom has 2 V, so it is 250 Ω.",
          "Neither reading requires a wire or a gap.",
        ].join('\n'),
      },
      {
        kind: "Attach a meter",
        figure: { type: "divider", supply: "6 V", top: "LDR", bottom: "6 kΩ", out: "Output", load: "3 kΩ" },
        prompt: "A cheap meter acts like the load shown. At this light level the LDR is 3 kΩ. A detector watching the join triggers above 3.5 V and draws no current.",
        parts: [
          number("Meter reading (V)", 2.4),
          choice("Effect of attaching it", "An existing trigger stops", ["A new trigger starts", "An existing trigger stops", "The trigger stays on"]),
        ],
        solution: [
          "The meter adds a path to ground.",
          "Alone the lower 6 kΩ gets 4 V. With the meter, 6 kΩ beside 3 kΩ acts like 2 kΩ and gets 6 × 2 ÷ 5 = 2.4 V.",
          "The light stayed fixed but the meter changed the split.",
        ].join('\n'),
      },
      {
        kind: "Reverse the alarm",
        figure: { type: "divider", supply: "5 V", top: "2 kΩ", bottom: "LDR", out: "Output" },
        prompt: "A shadow makes the LDR 8 kΩ. The alarm should see less than 2 V in shadow and more than 2 V in light, when the LDR is 500 Ω. Reuse both parts.",
        parts: [
          choice("Action", "Exchange the two parts", ["Exchange the two parts", "Keep both positions", "Bridge the fixed part with wire"]),
          number("Corrected shadow output (V)", 1),
        ],
        solution: [
          "Put the growing resistance above the join to lower the output in shadow.",
          "After swapping, shadow gives 5 × 2 ÷ 10 = 1 V. Light gives 5 × 2 ÷ 2.5 = 4 V.",
          "A wire across the top holds the output high.",
        ].join('\n'),
      },
      {
        kind: "After sunset",
        prompt: "A model LDR starts with 800 mobile electrons. When the lamp goes off, three quarters return to the valence band. Ignore other changes. Predict a later resistance test.",
        parts: [
          number("Mobile electrons left", 200),
          choice("Resistance", "It rises", ["It falls", "It rises", "It stays fixed"]),
          choice("Reason", "Fewer electrons remain in the conduction band", ["The band gap now stores the returning electrons", "The lamp stopped supplying the meter voltage", "Fewer electrons remain in the conduction band"]),
        ],
        solution: [
          "Returning to the valence band removes mobile carriers.",
          "One quarter of 800 leaves 200 mobile electrons, so resistance rises.",
          "The meter supplies its own test voltage.",
        ].join('\n'),
      },
    ],
  },
  "transistor": {
    ladder: [
      {
        id: "switch",
        first: {
          kind: "Follow the signal",
          figure: { type: "npn", supply: "5 V", base: "10 kΩ", load: "1 kΩ", input: "0 V" },
          prompt: "The input is held low as shown. Measure the collector relative to ground. Ignore the tiny current that can leak through an off transistor.",
          parts: [
            number("Collector (V)", 5),
            number("Load current (mA)", 0),
            choice("Why?", "No current means no load drop", ["No current means no load drop", "The collector copies the input", "The load always takes all five volts"]),
          ],
          solution: [
            "With no base drive the switch is open.",
            "Zero current drops 0 V across the load. The collector stays at 5 V.",
            "An off transistor can have a high collector voltage.",
          ].join('\n'),
        },
        again: {
          kind: "Work from a reading",
          figure: { type: "npn", supply: "9 V", base: "20 kΩ", load: "2 kΩ", input: "Button" },
          prompt: "The button selects ground or a positive drive that turns the NPN partly on. The collector reads 3 V. Ignore the tiny current that can leak through an off transistor. Which input was selected?",
          parts: [
            number("Load current (mA)", 3),
            choice("Input", "Positive drive", ["Positive drive", "Ground", "Either setting"]),
            choice("Evidence", "The load has a voltage drop", ["The collector is above ground", "The load has a voltage drop", "The input must equal the collector"]),
          ],
          solution: [
            "A drop across the load proves that current flows.",
            "The drop is 9 − 3 = 6 V. Divide by 2 kΩ for 3 mA.",
            "Ground drive would leave the collector at 9 V, not 3 V.",
          ].join('\n'),
        },
      },
      {
        id: "base",
        first: {
          kind: "Audit the working",
          figure: { type: "npn", supply: "9 V", base: "10 kΩ", load: "100 Ω", input: "3.7 V" },
          prompt: "A teammate divides 9 V by 10 kΩ to find base current. The conducting base is 0.7 V above the grounded emitter. Correct the calculation.",
          parts: [
            number("Base current (mA)", 0.3),
            choice("What voltage belongs in the division?", "Input minus the base voltage", ["Collector supply minus the input", "The entire input voltage", "Input minus the base voltage"]),
          ],
          solution: [
            "Use the voltage between the resistor ends.",
            "3.7 − 0.7 = 3 V. Divide by 10 kΩ to get 0.3 mA.",
            "The 9 V supply feeds the other branch.",
          ].join('\n'),
        },
        again: {
          kind: "Replace a driver",
          figure: { type: "npn", supply: "6 V", base: "?", load: "100 Ω", input: "4.7 V" },
          prompt: "The driver must supply exactly 0.2 mA to the base. Use a conducting base drop of 0.7 V. Choose the resistance.",
          parts: [
            number("Base resistor (kΩ)", 20),
            choice("Why avoid a wire?", "It removes the base current limit", ["The load would then block base current", "It removes the base current limit", "The base drop would absorb any input safely"]),
          ],
          solution: [
            "The resistor must carry the specified current with the remaining voltage.",
            "4.7 − 0.7 = 4 V. Divide by 0.2 mA for 20 kΩ.",
            "The junction drop alone cannot safely limit current.",
          ].join('\n'),
        },
      },
      {
        id: "gain",
        first: {
          kind: "Follow a small change",
          figure: { type: "npn", supply: "12 V", base: "10 kΩ", load: "200 Ω", input: "Variable" },
          prompt: "An NPN stays in its amplifying range with current gain 80. Base current rises from 0.1 to 0.15 mA. Find the increase in collector current.",
          parts: [
            number("Increase (mA)", 4),
            choice("Where does the extra load current come from?", "Collector supply", ["Collector supply", "Base current splitting into copies", "Voltage stored in the transistor"]),
          ],
          solution: [
            "Gain multiplies the change in base current.",
            "80 × (0.15 − 0.1) = 4 mA. The supply provides it.",
            "12 mA is the final current, not its increase.",
          ].join('\n'),
        },
        again: {
          kind: "Compare samples",
          figure: { type: "npn", supply: "9 V", base: "10 kΩ", load: "200 Ω", input: "Variable" },
          prompt: "Both samples amplify normally. Sample A gives 12 mA at the collector for 0.2 mA at the base. Sample B gives 10 mA for 0.1 mA. Compare their current gains.",
          parts: [
            choice("Larger gain", "Sample B", ["Sample A", "Sample B", "Equal gains"]),
            number("Difference in gain", 40),
            choice("Reason", "Compare collector current per unit of base current", ["Compare collector current per unit of base current", "Compare the two collector currents alone", "Compare each current with the supply voltage"]),
          ],
          solution: [
            "Gain measures how much collector current each unit of base current controls.",
            "A gives 12 ÷ 0.2 = 60. B gives 10 ÷ 0.1 = 100. The difference is 40.",
            "The larger output used twice the drive.",
          ].join('\n'),
        },
      },
      {
        id: "button",
        first: {
          kind: "Remove a part",
          figure: { type: "npn", supply: "9 V", base: "14 kΩ", load: "LED", input: "Button 5.7 V", emitter: "1 kΩ" },
          prompt: "With the button pressed, the emitter sits at 3 V. Find the current in its resistor. Then remove that resistor and leave a gap. Assume the LED lights only with collector current and an off transistor passes no current.",
          parts: [
            number("Original emitter current (mA)", 3),
            choice("With the gap", "The LED goes out", ["The LED brightens", "The brightness stays fixed", "The LED goes out"]),
            choice("Why?", "The return path is broken", ["The return path is broken", "The gap acts like zero ohms", "The base resistor takes over the emitter path"]),
          ],
          solution: [
            "The emitter needs a path back to ground.",
            "Before removal, 3 V ÷ 1 kΩ = 3 mA. An open gap stops the current.",
            "A wire would do the opposite of opening the path.",
          ].join('\n'),
        },
        again: {
          kind: "Bypass a part",
          figure: { type: "npn", supply: "9 V", base: "14 kΩ", load: "LED", input: "Button 5.6 V", emitter: "1 kΩ" },
          prompt: "With the button pressed, the emitter sits at 2.1 V. Imagine bridging the emitter resistor with wire. Use a 0.7 V base to emitter drop in both cases. Do not build this change.",
          parts: [
            number("Original base current (mA)", 0.2),
            number("New base current (mA)", 0.35),
            choice("Risk", "More base drive and no emitter resistor", ["More base drive and no emitter resistor", "The base resistor is shorted too", "The wire opens the LED path"]),
          ],
          solution: [
            "The base sits 0.7 V above the emitter.",
            "Originally (5.6 − 2.8) ÷ 14 = 0.2 mA. Grounding the emitter gives (5.6 − 0.7) ÷ 14 = 0.35 mA.",
            "The 14 kΩ still limits base current, but the LED can now draw too much.",
          ].join('\n'),
        },
      },
      {
        id: "ceiling",
        first: {
          kind: "Challenge a prediction",
          figure: { type: "npn", supply: "5 V", base: "10 kΩ", load: "1 kΩ", input: "2.7 V" },
          prompt: "Measured base current is 0.2 mA. Gain in amplifier use is 100. A friend predicts 20 mA through the load. Is that possible?",
          parts: [
            number("Most the load could ever carry (mA)", 5),
            choice("Verdict", "The load rules out the prediction", ["The load rules out the prediction", "Gain guarantees the predicted current", "The base voltage is multiplied by one hundred"]),
          ],
          solution: [
            "The resistor cannot get more than the supply here.",
            "5 V ÷ 1 kΩ = 5 mA at best. A real switch may pass less.",
            "20 mA would need 20 V across the load.",
          ].join('\n'),
        },
        again: {
          kind: "Find a candidate",
          figure: { type: "npn", supply: "12 V", base: "10 kΩ", load: "Choose load", input: "1.7 V" },
          prompt: "Base current is 0.1 mA. Gain is 80 in amplifier use. Which resistor would allow that predicted collector current with some voltage still left across the NPN?",
          parts: [
            choice("Load", "One kilohm", ["Two kilohms", "Three kilohms", "One kilohm"]),
            number("Voltage left (V)", 4),
            choice("Test", "The load drop must be below the supply", ["The load drop must equal the base drop", "The largest load always allows the most current", "The load drop must be below the supply"]),
          ],
          solution: [
            "Check how much voltage the predicted current needs.",
            "80 × 0.1 = 8 mA. Through 1 kΩ it needs 8 V, leaving 4 V.",
            "The other loads need 16 V or 24 V, beyond the supply.",
          ].join('\n'),
        },
      },
      {
        id: "sensor",
        first: {
          kind: "Detect a ball",
          figure: { type: "npn", supply: "5 V", base: "10 kΩ", load: "LED + 1 kΩ", input: "Light sensor" },
          prompt: "A driver chip repeats a voltage without drawing any current. It copies the output of a 5 V divider with 9 kΩ above and an LDR below. The LDR goes from 1 kΩ to 6 kΩ as a ball blocks light. Treat the LED as on for input above 0.7 V and off below.",
          parts: [
            number("Clear input (V)", 0.5),
            number("Blocked input (V)", 2),
            choice("Response", "The LED turns on as the lower share grows", ["The LED turns off as divider current falls", "The LED stays on because the supply is fixed", "The LED turns on as the lower share grows"]),
          ],
          solution: [
            "Compare the driver voltage with the switch threshold.",
            "Clear gives 5 × 1 ÷ 10 = 0.5 V. Blocked gives 5 × 6 ÷ 15 = 2 V.",
            "The voltage rises past 0.7 V even though divider current falls.",
          ].join('\n'),
        },
        again: {
          kind: "Tune a switch",
          figure: { type: "npn", supply: "5 V", base: "10 kΩ", load: "LED + 1 kΩ", input: "Knob driver" },
          prompt: "A driver chip repeats a voltage without drawing any current. It copies the wiper of a linear pot that has its own 3.5 V supply. Treat the LED as on above 0.7 V input and off below. Find the boundary measured from the positive end.",
          parts: [
            number("Travel from positive end (%)", 80),
            choice("Just beyond it toward ground", "The LED goes out", ["The LED turns on", "The LED stays on", "The LED goes out"]),
            choice("Why?", "The track below the wiper gets shorter", ["The base resistor gets larger", "The track below the wiper gets shorter", "The collector supply falls"]),
          ],
          solution: [
            "The ground end sets zero output.",
            "0.7 ÷ 3.5 is 20% from ground, so travel from positive is 80%.",
            "Further travel lowers the input. Using 20% from positive reverses the reference.",
          ].join('\n'),
        },
      },
    ],
    prove: [
      {
        kind: "Trace a fault",
        figure: { type: "npn", supply: "6 V", base: "10 kΩ", load: "1 kΩ", input: "2.7 V" },
        prompt: "The collector reads 6 V. Either the base resistor broke open or the collector resistor was bridged by wire. The input driver reports zero current. Use 0.7 V for a conducting base drop.",
        parts: [
          choice("Fault", "Open base resistor", ["Open base resistor", "Bridged collector resistor", "Both explanations fit"]),
          number("Expected input current with intact base path (mA)", 0.2),
        ],
        solution: [
          "Both faults can leave the collector high. Check the separate base path.",
          "An intact path draws (2.7 − 0.7) ÷ 10 = 0.2 mA.",
          "A wire across the collector load cannot explain zero input current.",
        ].join('\n'),
      },
      {
        kind: "Read the output",
        figure: { type: "npn", supply: "10 V", base: "20 kΩ", load: "1 kΩ", input: "2.7 V" },
        prompt: "The NPN amplifies with current gain 60. Use 0.7 V across base and emitter. What will a meter from collector to ground read?",
        parts: [
          number("Collector (V)", 4),
          choice("If input rises slightly within this range", "Collector voltage falls", ["Collector voltage falls", "Collector voltage rises", "Collector voltage stays fixed"]),
        ],
        solution: [
          "The collector gets what remains after the load drop.",
          "2 ÷ 20 = 0.1 mA into the base gives 6 mA through the load. That drops 6 V, leaving 4 V.",
          "More drive increases the drop, so the collector voltage falls.",
        ].join('\n'),
      },
      {
        kind: "Reconstruct the input",
        figure: { type: "npn", supply: "9 V", base: "14 kΩ", load: "LED", input: "Button", emitter: "1 kΩ" },
        prompt: "The button is pressed. The emitter resistor carries 2 mA and the base resistor carries 0.1 mA. Use a 0.7 V base to emitter drop. Recover the button voltage.",
        parts: [
          number("Button voltage (V)", 4.1),
          choice("Why include the emitter drop?", "The base sits above the emitter", ["The emitter is always at ground", "The base sits above the emitter", "The LED shares the base resistor current"]),
        ],
        solution: [
          "Walk up from ground along the input path.",
          "The emitter is at 2 V. The base is at 2.7 V. Add 0.1 × 14 = 1.4 V to get 4.1 V.",
          "Starting the base at 0.7 V skips the emitter resistor.",
        ].join('\n'),
      },
      {
        kind: "Count the currents",
        figure: { type: "npn", supply: "9 V", base: "10 kΩ", load: "300 Ω", input: "Variable", emitter: "1 kΩ" },
        prompt: "The NPN is amplifying. The emitter resistor drops 3 V. Base current is 0.05 mA. Both base and collector currents leave through the emitter. Find the current gain.",
        parts: [
          number("Collector current (mA)", 2.95),
          number("Gain", 59),
          choice("Which ratio gives gain?", "Collector current over base current", ["Emitter current over base current", "Collector voltage over base voltage", "Collector current over base current"]),
        ],
        solution: [
          "Separate the two currents before finding gain.",
          "3 V ÷ 1 kΩ = 3 mA. Subtract 0.05 to get 2.95 mA.",
          "2.95 ÷ 0.05 = 59. Using all 3 mA gives 60 and counts the base too.",
        ].join('\n'),
      },
    ],
  },
  "part-kinds": {
    ladder: [
      {
        id: "meaning",
        first: {
          kind: "Watch a replay",
          prompt: "A camera records a paddle position sensor only at the two ends of a swing. The sensor voltage can follow every position smoothly. Classify the sensor output before recording.",
          parts: [
            choice("Signal", "Analog", ["Digital", "Analog"]),
            choice("Better test", "Hold the paddle midway and look for a stable middle value", ["Count the two saved frames", "Hold the paddle midway and look for a stable middle value", "Check whether the camera has a battery"]),
          ],
          solution: [
            "Classify the possible readings at the sensor.",
            "A held intermediate position can give an intermediate voltage.",
            "Two samples miss the rest of the swing.",
          ].join('\n'),
        },
        again: {
          kind: "Noisy cable",
          prompt: "A receiver treats anything below 1 V as clear and anything above 3 V as blocked. Other voltages are invalid. A cable delivers 0.2, 0.8, 3.2 and 4 V in order.",
          parts: [
            number("How many different states did the receiver see?", 2),
            choice("Signal as decoded", "Digital", ["Analog", "Digital"]),
            choice("Reason", "Several voltages stand for each state", ["Every measured voltage means a new state", "Several voltages stand for each state", "Only exact zero and five can carry bits"]),
          ],
          solution: [
            "Count what the receiver can distinguish.",
            "The first two mean clear. The last two mean blocked. That gives two messages.",
            "Noise within a range adds no new message.",
          ].join('\n'),
        },
      },
      {
        id: "energy",
        first: {
          kind: "Open the package",
          prompt: "A sealed pad changes resistance when squeezed. It has no power source and does nothing else. Someone calls it active because pressing it changes current.",
          parts: [
            choice("Pad", "Passive", ["Passive", "Active"]),
            choice("Deciding evidence", "It only resists current", ["It responds to a human action", "Its resistance can vary continuously", "It only resists current"]),
          ],
          solution: [
            "Changing resistance alone gives no gain.",
            "The pad simply limits current supplied elsewhere.",
            "Responding to pressure does not make it a powered amplifier.",
          ].join('\n'),
        },
        again: {
          kind: "Find the source",
          prompt: "A hand crank spins a tiny generator. It supplies electrical power to a pocket scoreboard. Use the course rule that a part putting power into a circuit is active.",
          parts: [
            choice("Generator", "Active", ["Active", "Passive"]),
            choice("Why?", "It delivers electrical power", ["It contains moving parts", "It has no battery compartment", "It delivers electrical power"]),
          ],
          solution: [
            "Follow energy across the generator terminals.",
            "The crank supplies mechanical energy and the generator delivers electrical power.",
            "A battery is only one way to supply power.",
          ].join('\n'),
        },
      },
      {
        id: "boundary",
        first: {
          kind: "Place the probe",
          prompt: "A module turns a weak, smoothly varying microphone voltage into a much stronger copy. A second stage reports only whether the crowd is loud enough. You need to compare two cheers that both pass the test.",
          parts: [
            choice("Probe location", "After the boost but before the test", ["After the boost but before the test", "At the yes or no output", "Either place works"]),
            choice("Boost stage", "Active", ["Active", "Passive"]),
            choice("Why this location?", "It preserves differences above the cutoff", ["It preserves differences above the cutoff", "Every powered stage produces bits", "The yes state gets larger for louder cheers"]),
          ],
          solution: [
            "The boost provides gain while keeping the range of loudness values.",
            "The first stage is active. Its analog output can distinguish the cheers.",
            "The test reduces both to the same yes.",
          ].join('\n'),
        },
        again: {
          kind: "Trace the change",
          prompt: "A button sends pressed or released to a motor controller. The controller uses a small signal to control a large motor current. Speed builds smoothly after a press. Which observation tells you how far through startup the motor is?",
          parts: [
            choice("Observation", "Actual speed", ["Button state", "Actual speed", "Either observation"]),
            choice("Controller", "Active", ["Active", "Passive"]),
            choice("Why?", "Speed can keep changing during one pressed state", ["Speed can keep changing during one pressed state", "Pressed always means full speed", "An active controller only allows two speeds"]),
          ],
          solution: [
            "The controller uses a small signal to control more current.",
            "The button can stay pressed while speed passes through many values.",
            "A single pressed state cannot tell you which speed you reached.",
          ].join('\n'),
        },
      },
      {
        id: "storage",
        first: {
          kind: "One last blink",
          prompt: "A part stores electrical energy when charged. After the supply is removed it briefly lights a lamp, then runs down. It has no gain and can only return stored charge. Course rule: a part that only gives back energy it stored earlier is passive.",
          parts: [
            choice("Part", "Passive", ["Active", "Passive"]),
            choice("What supports that choice?", "It must recharge before repeating the blink", ["It must recharge before repeating the blink", "It can light a lamp once", "It has two leads"]),
          ],
          solution: [
            "A storage part can give back energy it received earlier.",
            "After discharge it must be charged again.",
            "A brief blink alone does not prove the part is a power source.",
          ].join('\n'),
        },
        again: {
          kind: "Two boxes",
          prompt: "Box A only stores and returns charge. Box B uses a separate supply so a weak pulse can control a much stronger pulse. Both outputs fade smoothly after a pulse.",
          parts: [
            choice("Which has gain?", "Box B alone", ["Box B alone", "Box A alone", "Both boxes"]),
            choice("What if the fades look identical?", "Their energy sources still differ", ["Both must be passive", "Both must be digital", "Their energy sources still differ"]),
          ],
          solution: [
            "Check where the stronger pulse gets its energy.",
            "B controls extra energy from its supply. A just returns charge.",
            "The shape of a fade cannot establish gain.",
          ].join('\n'),
        },
      },
      {
        id: "encoding",
        first: {
          kind: "Read a score",
          prompt: "One wire carries a short pulse for each point. During each time slot the receiver recognizes only pulse or silence. A game can reach eleven points. Classify the wire format.",
          parts: [
            choice("Format", "Digital", ["Digital", "Analog"]),
            number("Pulses for a rise from three to eight", 5),
            choice("Why?", "Counting repeated bits can represent many scores", ["Eleven scores require eleven voltage levels", "A changing score needs a smooth signal", "Counting repeated bits can represent many scores"]),
          ],
          solution: [
            "Each slot offers a choice between two states.",
            "8 − 3 = 5 pulses. Repetition lets the count exceed one.",
            "A large score does not require a continuously varying voltage.",
          ].join('\n'),
        },
        again: {
          kind: "Decode a panel",
          prompt: "A panel has two separate lamps. Each is either lit or dark. Both may be lit together and both may be dark. A designer says the pair must be analog because it shows more than two patterns.",
          parts: [
            number("Possible patterns", 4),
            choice("Verdict", "Two digital states per lamp still give a digital code", ["The pair becomes analog when both are lit", "Two digital states per lamp still give a digital code", "Only one lamp can carry a bit at a time"]),
          ],
          solution: [
            "Count the independent choices.",
            "Two choices for each lamp give 2 × 2 = 4 patterns.",
            "A collection of bits need not represent a smooth range.",
          ].join('\n'),
        },
      },
      {
        id: "evidence",
        first: {
          kind: "Judge a mystery strip",
          prompt: "A strip gives a smoothly changing reading as it bends. It could be a plain resistive strip or a powered amplifier with the same output curve. You only have the curve.",
          parts: [
            choice("Reading", "Analog", ["Digital", "Analog"]),
            choice("Part", "More evidence needed", ["Definitely active", "More evidence needed", "Definitely passive"]),
            choice("What would settle it?", "Check for a powered gain stage", ["Collect more points on the same curve", "Check for a powered gain stage", "Check whether the curve is straight"]),
          ],
          solution: [
            "A smooth range tells you the signal type.",
            "Both proposed parts could give that range. Only the powered amplifier provides gain.",
            "A straight or curved plot alone cannot identify the part.",
          ].join('\n'),
        },
        again: {
          kind: "Missing specification",
          prompt: "A chip lets a tiny input current control a larger output current. Its sheet lists only the lowest and highest output voltages. It gives no information about the values meant to carry messages.",
          parts: [
            choice("Chip", "Active", ["Active", "Passive"]),
            choice("Signal", "Cannot tell yet", ["Definitely analog", "Definitely digital", "Cannot tell yet"]),
            choice("Missing evidence", "Whether intermediate levels carry distinct meanings", ["Whether intermediate levels carry distinct meanings", "Whether the chip has gain", "Whether the highest voltage is positive"]),
          ],
          solution: [
            "Current gain settles the part classification.",
            "The output might use a whole range or just two states.",
            "Listing two endpoints does not tell you what happens between them.",
          ].join('\n'),
        },
      },
    ],
    prove: [
      {
        kind: "Inspect a mat",
        prompt: "A floor mat contains only two metal contacts. They touch under a player’s foot. A reader records contact or no contact. Classify the mat and the recorded state separately.",
        parts: [
          choice("Mat", "Passive", ["Passive", "Active"]),
          choice("State", "Digital", ["Analog", "Digital"]),
          choice("Why?", "The mat only closes a path and the reader sees two states", ["The mat only closes a path and the reader sees two states", "Foot pressure varies so the reader must measure force", "Changing the reader state proves electrical gain"]),
        ],
        solution: [
          "The contacts open or close a path without adding power or gain.",
          "The reader distinguishes two states, so the record is digital.",
          "It cannot tell how hard the player stepped.",
        ].join('\n'),
      },
      {
        kind: "Replace a dial",
        prompt: "An amplifier follows every position of a smooth dial. A replacement keeps the amplifier but adds a final test that sends only left or right. Which classification changes at the output connector?",
        parts: [
          choice("Change", "Analog becomes digital", ["Digital becomes analog", "Analog becomes digital", "Neither changes"]),
          choice("Amplifier after replacement", "Still active", ["Now passive", "Still active"]),
          choice("Why?", "The test discards position detail while gain remains", ["Two states remove the need for power", "The test discards position detail while gain remains", "A moving dial always gives an analog final message"]),
        ],
        solution: [
          "The test groups many positions under each of two labels.",
          "That changes the message from analog to digital.",
          "The amplifier still provides gain even though the final message is simpler.",
        ].join('\n'),
      },
      {
        kind: "Check a claim",
        prompt: "A player says a wire must carry an analog message because its voltage passes through 2 V on every change between low and high. The receiver ignores the transition and saves one bit per interval.",
        parts: [
          number("Values one interval can store", 2),
          choice("Best response", "The crossing has no separate meaning", ["Every crossed voltage is a message", "The crossing has no separate meaning", "Only a passive wire can change instantly"]),
        ],
        solution: [
          "Classify the information the receiver keeps.",
          "One bit has two values. The crossing is ignored.",
          "A real voltage can take time to change while carrying digital information.",
        ].join('\n'),
      },
      {
        kind: "Choose a pickup",
        prompt: "Pickup A only changes resistance smoothly with force. Pickup B uses powered transistors to boost a signal and reports hit or miss. The club needs to rank three different hit strengths using a suitable reader.",
        parts: [
          choice("Pickup", "A alone", ["B alone", "Either pickup", "A alone"]),
          choice("Selected sensing part", "Passive", ["Passive", "Active"]),
          choice("Reason", "Different strengths can give different resistances", ["Different strengths can give different resistances", "More gain guarantees more output states", "Three strengths fit into a single yes or no report"]),
        ],
        solution: [
          "Keep the force detail until the reader can compare it.",
          "A varies resistance without gain. A suitable reader can compare three distinct values.",
          "B discards those differences when it reports only hit or miss.",
        ].join('\n'),
      },
    ],
  },
  "pot": {
    ladder: [
      {
        id: "track",
        first: {
          kind: "Identify the pins",
          prompt: "On a disconnected pot, pins A and B always measure 20 kΩ apart. A to C now measures 7 kΩ. Identify the wiper and predict the remaining reading.",
          parts: [
            choice("Wiper", "Pin C", ["Pin B", "Pin A", "Pin C"]),
            number("B to C (kΩ)", 13),
            choice("Why?", "The fixed pair spans the full track", ["The fixed pair spans the full track", "The wiper must be on the fixed pair", "The two changing readings must be equal"]),
          ],
          solution: [
            "The pair that never changes marks the ends.",
            "C taps the track. That leaves 20 − 7 = 13 kΩ on the B side.",
            "Only the halfway setting gives equal halves.",
          ].join('\n'),
        },
        again: {
          kind: "Test a log",
          prompt: "On an isolated pot, the wiper reads 2 kΩ to the left end and 8 kΩ to the right. After a turn the left reading is 6 kΩ. The log claims the right is now 12 kΩ.",
          parts: [
            number("Correct right reading (kΩ)", 4),
            number("End to end (kΩ)", 10),
            choice("Error", "Both sides grew in the log", ["The total should double with the turn", "The shorter side must always stay shorter", "Both sides grew in the log"]),
          ],
          solution: [
            "A turn transfers track from one side to the other.",
            "The total is 2 + 8 = 10 kΩ. The right now has 10 − 6 = 4 kΩ.",
            "Adding four to both invents extra track.",
          ].join('\n'),
        },
      },
      {
        id: "direction",
        first: {
          kind: "Flip the leads",
          figure: { type: "divider", supply: "8 V", top: "6 kΩ", bottom: "2 kΩ", out: "Wiper" },
          prompt: "The two parts shown are sections of one pot. Swap the supply and ground connections at the outside pins without moving the wiper.",
          parts: [
            number("New wiper voltage (V)", 6),
            choice("What stays fixed?", "Supply current", ["Supply current", "Wiper voltage", "Resistance between the wiper and ground"]),
          ],
          solution: [
            "The same whole track remains across the supply.",
            "The 6 kΩ section now goes to ground, giving 8 × 6 ÷ 8 = 6 V.",
            "The old 2 V reading used the opposite end as zero.",
          ].join('\n'),
        },
        again: {
          kind: "Backwards dial",
          figure: { type: "divider", supply: "5 V", top: "Top track", bottom: "Lower track", out: "Wiper" },
          prompt: "A linear pot gives 4 V when the pointer is 20% clockwise from its fully counterclockwise stop. The stops span the whole track. Predict the reading at 60% clockwise.",
          parts: [
            number("Reading (V)", 2),
            choice("Which end is clockwise?", "Ground end", ["Ground end", "Positive end", "Neither end"]),
            choice("Clue", "The first reading leaves eighty percent below the wiper", ["The first reading leaves eighty percent below the wiper", "Twenty percent always means one volt", "The middle pin must be grounded"]),
          ],
          solution: [
            "The starting reading tells you which way the dial runs.",
            "4 of 5 V leaves 80% below. Clockwise travel reduces that share.",
            "At 60% travel only 40% remains, giving 2 V. Counting from ground would give 3 V.",
          ].join('\n'),
        },
      },
      {
        id: "limit",
        first: {
          kind: "Protect the dimmer",
          figure: { type: "divider", supply: "6 V", top: "Fixed + pot", bottom: "LED 2 V", out: "Top of the LED" },
          prompt: "A forward LED drops 2 V and allows 20 mA. A wiper and one end give 0 to 1 kΩ in series with it. Find the smallest fixed resistor that protects it throughout.",
          parts: [
            number("Fixed resistor (Ω)", 200),
            choice("Critical setting", "Zero ohms", ["Half travel", "Zero ohms", "Full resistance"]),
            choice("Why?", "Least resistance gives most current", ["The pot always contributes its full rating", "The LED absorbs all spare voltage", "Least resistance gives most current"]),
          ],
          solution: [
            "At zero the pot contributes no protection.",
            "The fixed part must take 6 − 2 = 4 V at 0.02 A. Use 200 Ω.",
            "The 1 kΩ rating describes the other extreme.",
          ].join('\n'),
        },
        again: {
          kind: "Test a shortcut",
          figure: { type: "divider", supply: "? V", top: "100 Ω + pot", bottom: "LED 2 V", out: "Top of the LED" },
          prompt: "A forward LED drops 2 V and allows 10 mA. The series pot can reach zero. Find the highest supply voltage that is safe at every setting. A friend wants to use 5 V and just draw a line on the dial as a warning.",
          parts: [
            number("Highest safe supply (V)", 3),
            number("Current at zero with 5 V (mA)", 30),
            choice("Does the line make 5 V safe?", "No, the pot can still reach zero", ["Yes, the LED limits its own current", "Yes, the pot always adds some resistance", "No, the pot can still reach zero"]),
          ],
          solution: [
            "The worst case is the pot at zero, with only 100 Ω left.",
            "At 10 mA the 100 Ω drops 1 V. Add the LED’s 2 V to get 3 V.",
            "With 5 V the resistor takes 3 V, and 3 ÷ 100 = 30 mA. A line on the dial cannot stop that.",
          ].join('\n'),
        },
      },
      {
        id: "wiring",
        first: {
          kind: "Stuck brightness",
          figure: { type: "divider", supply: "8 V", top: "200 Ω + pot", bottom: "LED 2 V", out: "Top of the LED" },
          prompt: "A 1 kΩ pot is in series with the fixed part and a forward LED rated for 40 mA dropping 2 V. Turning does nothing. The pot works on a meter, but the builder used both outside pins.",
          parts: [
            number("Current (mA)", 5),
            choice("Repair", "Use the wiper and one end", ["Reverse the outside pins", "Use the wiper and one end", "Remove the fixed resistor"]),
            choice("Why?", "Only a tap moves along the track", ["Only a tap moves along the track", "End polarity changes track length", "The fixed part cancels all adjustment"]),
          ],
          solution: [
            "The outside pins always include all 1 kΩ.",
            "6 V ÷ 1.2 kΩ = 5 mA. Swapping the ends keeps that value.",
            "Use the wiper to vary the length and keep the fixed protection.",
          ].join('\n'),
        },
        again: {
          kind: "Choose a pair",
          prompt: "An isolated linear 12 kΩ pot has ends A and B and wiper W. Clockwise motion takes W toward B. You want resistance to grow clockwise. Start one quarter of the way from A.",
          parts: [
            choice("Pair", "Pins A and W", ["Pins B and W", "Pins A and B", "Pins A and W"]),
            number("Starting resistance (kΩ)", 3),
            choice("Why?", "The length from A grows", ["The length from B grows", "The whole track stretches", "The length from A grows"]),
          ],
          solution: [
            "Use the end the wiper moves away from.",
            "The path back to A starts at one quarter of 12 kΩ, or 3 kΩ.",
            "The B path starts at 9 kΩ and shrinks.",
          ].join('\n'),
        },
      },
      {
        id: "load",
        first: {
          kind: "Connect the display",
          figure: { type: "divider", supply: "9 V", top: "3 kΩ", bottom: "6 kΩ", out: "Wiper", load: "3 kΩ" },
          prompt: "The top and bottom are one pot split by the wiper. The display adds the load shown. The unloaded wiper gave 6 V. Predict the new reading.",
          parts: [
            number("Loaded wiper (V)", 3.6),
            choice("Why?", "The display shares the lower section’s two connections", ["The display extends the track in series", "The original pot ratio always fixes the output", "The display shares the lower section’s two connections"]),
          ],
          solution: [
            "The display provides a second route from wiper to ground.",
            "6 kΩ beside 3 kΩ acts like 2 kΩ. The wiper now gets 9 × 2 ÷ 5 = 3.6 V.",
            "The physical track stays unchanged, but the electrical split changes.",
          ].join('\n'),
        },
        again: {
          kind: "Compare knobs",
          figure: { type: "divider", supply: "6 V", top: "2 kΩ", bottom: "2 kΩ", out: "Wiper", load: "2 kΩ" },
          prompt: "Both linear pots are centred. The drawing shows a 4 kΩ pot with a 2 kΩ load. Replace it with a 12 kΩ pot at centre and keep the load.",
          parts: [
            number("Replacement output (V)", 1.2),
            choice("Which gives closer to three volts?", "The original pot", ["The replacement pot", "Both are equally close", "The original pot"]),
            choice("Why?", "The same load matters more beside a larger lower resistance", ["A larger pot always gives more voltage", "Centre guarantees half voltage under any load", "The same load matters more beside a larger lower resistance"]),
          ],
          solution: [
            "The load changes each effective lower half.",
            "Originally two 2 kΩ paths make 1 kΩ, giving 2 V. Now 6 kΩ beside 2 kΩ makes 1.5 kΩ.",
            "6 × 1.5 ÷ 7.5 = 1.2 V. The original is closer to 3 V.",
          ].join('\n'),
        },
      },
      {
        id: "calibrate",
        first: {
          kind: "Mark the dial",
          figure: { type: "divider", supply: "8 V", top: "300 Ω + pot", bottom: "LED 2 V", out: "Top of the LED" },
          prompt: "A forward LED drops 2 V. The series pot grows linearly from zero to 1200 Ω. The current is highest with the pot at zero. How far must you turn it, starting from zero, to cut that current in half?",
          parts: [
            number("Travel (%)", 25),
            choice("What must double?", "Total series resistance", ["Total series resistance", "Pot resistance alone", "Voltage across the LED"]),
          ],
          solution: [
            "At fixed resistor voltage, halving current takes twice the total resistance.",
            "The total must grow from 300 to 600 Ω. The pot adds 300 Ω.",
            "That is one quarter of the travel. Half travel would add too much.",
          ].join('\n'),
        },
        again: {
          kind: "Read a faded scale",
          figure: { type: "divider", supply: "5 V", top: "150 Ω + pot", bottom: "LED 2 V", out: "Top of the LED" },
          prompt: "A forward LED drops 2 V. At the halfway mark a linear series pot gives a circuit current of 5 mA. Its range starts at zero. Find its full resistance.",
          parts: [
            number("Full pot (Ω)", 900),
            choice("Why not double the total resistance?", "Only the pot is at half value", ["Only the pot is at half value", "The fixed resistor also halves", "The LED takes half the supply"]),
          ],
          solution: [
            "Separate the fixed part before scaling up.",
            "3 V ÷ 0.005 A = 600 Ω total. Subtract 150 Ω to get 450 Ω at halfway.",
            "Double only 450 Ω for 900 Ω. Doubling 600 Ω counts the fixed part twice.",
          ].join('\n'),
        },
      },
    ],
    prove: [
      {
        kind: "Replace a knob",
        figure: { type: "divider", supply: "6 V", top: "3 kΩ", bottom: "1 kΩ", out: "Wiper" },
        prompt: "The drawing shows an unloaded linear pot. Replace it with a 20 kΩ linear pot at the same fraction from ground. Keep the orientation.",
        parts: [
          number("New output (V)", 1.5),
          number("New supply current (mA)", 0.3),
          choice("Why?", "The fraction stays fixed but the track draws less", ["The fraction stays fixed but the track draws less", "The larger track multiplies output voltage", "The same position forces the same current"]),
        ],
        solution: [
          "The wiper keeps its share of the track.",
          "One quarter of 6 V gives 1.5 V. The full track now draws 6 ÷ 20 = 0.3 mA.",
          "The same fraction does not preserve current.",
        ].join('\n'),
      },
      {
        kind: "Find the break",
        figure: { type: "divider", supply: "5 V", top: "4 kΩ", bottom: "6 kΩ", out: "Wiper" },
        prompt: "These are the sections of a pot. The wiper now reads 5 V and stays there through a turn. Exactly one outside lead came loose. The wiper contact is good.",
        parts: [
          choice("Loose lead", "Ground lead", ["Positive lead", "Either lead", "Ground lead"]),
          number("Track current (mA)", 0),
          choice("Reason", "No current means no drop along the connected track", ["The wiper must be touching the positive end", "No current means no drop along the connected track", "An open lead behaves like a wire to ground"]),
        ],
        solution: [
          "A loose end stops track current.",
          "At 0 mA every connected point stays at the remaining lead voltage.",
          "Seeing 5 V means positive remains. Losing positive would leave zero.",
        ].join('\n'),
      },
      {
        kind: "Check the range",
        figure: { type: "divider", supply: "9 V", top: "350 Ω + pot", bottom: "LED 2 V", out: "Top of the LED" },
        prompt: "A forward LED drops 2 V. A series pot ranges from zero to 1 kΩ. The club wants a 4 mA dim setting. How much extra series resistance would be needed with the pot already at maximum?",
        parts: [
          number("Extra (Ω)", 400),
          choice("Can the original reach the target?", "No, its minimum current is too high", ["No, its minimum current is too high", "No, its maximum current is too low", "Yes, increasing resistance always reaches zero current"]),
        ],
        solution: [
          "The dimmest setting still has a finite current.",
          "7 V ÷ 0.004 A = 1750 Ω needed. The original reaches only 1350 Ω.",
          "The missing 400 Ω explains why full travel still leaves it too bright.",
        ].join('\n'),
      },
      {
        kind: "Check the endpoint",
        figure: { type: "divider", supply: "5 V", top: "0 Ω", bottom: "10 kΩ", out: "Wiper" },
        prompt: "A pot wiper touches the positive end. A teammate says the zero reading from that end to the wiper shorts the supply. No load is attached.",
        parts: [
          number("Wiper (V)", 5),
          number("Supply current (mA)", 0.5),
          choice("Verdict", "The full track still separates supply and ground", ["The full track still separates supply and ground", "The wiper bypasses the entire track", "The supply is open at the wiper"]),
        ],
        solution: [
          "Trace the complete path between the outside pins.",
          "Zero above means no top drop, so the wiper reads 5 V. The 10 kΩ below draws 0.5 mA.",
          "Zero in one section does not short both ends.",
        ].join('\n'),
      },
    ],
  },
};
