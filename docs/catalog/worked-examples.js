// Worked examples from Figures 20–33. Question, answer and scoring text are selectable HTML.
window.EgoWorkedExamples = {
  EI: {
    accent: "#e46c0a",
    tint: "#faede0",
    html: `
      <div class="worked-card">
        <h4 class="worked-title">Phase recognition from overview frames</h4>
        <div class="worked-row worked-question">
          <span aria-hidden="true" class="worked-badge">Q</span>
          <div class="worked-body">
            <p class="worked-prompt">Based on overview frames sampled uniformly across the entire video, which experimental phase does this first-person recording belong to?</p>
            <ul class="worked-choices" style="--choice-columns:4">
              <li>weighing</li>
              <li>reaction_setup</li>
              <li>filtration</li>
              <li>extraction</li>
              <li>TLC analysis</li>
              <li>rotary evaporation</li>
              <li>analytical sample preparation</li>
              <li>column chromatography setup</li>
            </ul>
            <p class="worked-format"><strong>Format:</strong> give exactly one phase name, then briefly describe the key visible apparatus or operations that support it.</p>
          </div>
        </div>
        <div class="worked-row worked-answer">
          <span aria-hidden="true" class="worked-badge">A</span>
          <div class="worked-body">
            <p class="worked-answer-title">rotary evaporation</p>
            <p class="worked-evidence"><strong>Evidence (12, 20, 74, 86, 98 s):</strong> the frames show the <strong>rotary evaporator</strong> with a <strong>vertical condenser column</strong>, a <strong>round-bottom flask</strong> joined through a ground-glass joint and a metal clip, a <strong>small receiving flask</strong> below the condenser, a <strong>vacuum-control touchscreen</strong> showing Torr readings, and a <strong>heated water bath</strong>. The operator opens the clip at the joint, removes the flask, and adjusts the clamp of the receiving flask.</p>
          </div>
        </div>
      </div>
      <section class="worked-scoring">
        <h4>Scoring Rubric</h4>
        <table class="worked-table worked-rubric">
          <thead>
            <tr>
              <th scope="col">Criterion</th>
              <th scope="col">Weight</th>
              <th scope="col">Critical</th>
              <th scope="col">Requirement</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Core</th>
              <td class="worked-weight"><strong>0.5</strong></td>
              <td class="worked-critical"><strong>Yes</strong></td>
              <td>Gives one phase name</td>
            </tr>
            <tr>
              <th scope="row">Evidence</th>
              <td class="worked-weight"><strong>0.5</strong></td>
              <td class="worked-critical"><strong>No</strong></td>
              <td>Briefly describes the key visible apparatus or operations that support the phase.</td>
            </tr>
          </tbody>
        </table>
      </section>
    `,
  },
  DD: {
    accent: "#bf4847",
    tint: "#f8ecec",
    html: `
      <div class="worked-card">
        <h4 class="worked-title">Direction of nozzle motion</h4>
        <div class="worked-row worked-question">
          <span aria-hidden="true" class="worked-badge">Q</span>
          <div class="worked-body">
            <p class="worked-prompt">From 126 to 128 s, does the narrow curved nozzle of the white wash bottle withdraw from the round-bottom flask opening or move farther into it?</p>
            <ul class="worked-choices" style="--choice-columns:2">
              <li>Withdraws from the opening</li>
              <li>Moves farther into the opening</li>
            </ul>
            <p class="worked-format"><strong>Format:</strong> State one direction and cite the visible nozzle position at the decisive times.</p>
          </div>
        </div>
        <div class="worked-row worked-answer">
          <span aria-hidden="true" class="worked-badge">A</span>
          <div class="worked-body">
            <p class="worked-answer-title">Withdraws from the flask opening</p>
            <p class="worked-evidence"><strong>Evidence (126, 127, 128 s):</strong> the nozzle is inside the opening at 126 s, above and to its right at 127 s, and clear of the flask as the wash bottle moves right at 128 s.</p>
          </div>
        </div>
      </div>
      <section class="worked-scoring">
        <h4>Scoring Rubric</h4>
        <table class="worked-table worked-rubric">
          <thead>
            <tr>
              <th scope="col">Criterion</th>
              <th scope="col">Weight</th>
              <th scope="col">Critical</th>
              <th scope="col">Requirement</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Core</th>
              <td class="worked-weight"><strong>0.6</strong></td>
              <td class="worked-critical"><strong>Yes</strong></td>
              <td>Identifies the direction of nozzle motion relative to the flask opening.</td>
            </tr>
            <tr>
              <th scope="row">Evidence</th>
              <td class="worked-weight"><strong>0.4</strong></td>
              <td class="worked-critical"><strong>No</strong></td>
              <td>Cites the visible inside, outside, and separated positions in the supplied frames.</td>
            </tr>
          </tbody>
        </table>
      </section>
    `,
  },
  IB: {
    accent: "#00858c",
    tint: "#e4f2f3",
    html: `
      <div class="worked-card">
        <h4 class="worked-title">Two additions to a vacuum filtration funnel</h4>
        <div class="worked-row worked-question">
          <span aria-hidden="true" class="worked-badge">Q</span>
          <div class="worked-body">
            <p class="worked-prompt">At about 98–122 s, the operator adds material to a vacuum filtration funnel twice. For each addition in order, identify the source container, the material's color and state, and the visible final condition of the solids in the funnel.</p>
            <p class="worked-format"><strong>Format:</strong> Report both additions in time order and cite the visible material flow and color changes.</p>
          </div>
        </div>
        <div class="worked-row worked-answer">
          <span aria-hidden="true" class="worked-badge">A</span>
          <div class="worked-body">
            <p class="worked-answer-title">Two additions from a graduated glass bottle</p>
            <p class="worked-evidence"><strong>Evidence (100–101 s):</strong> dark brown liquid covers the previously dry white solid and darkens the filter cake. (117–120 s): dark liquid wets the top of the beige cake and turns it brown. A graduated glass bottle is visible as the source in both events.</p>
          </div>
        </div>
      </div>
      <section class="worked-scoring">
        <h4>Scoring Rubric</h4>
        <table class="worked-table worked-rubric">
          <thead>
            <tr>
              <th scope="col">Criterion</th>
              <th scope="col">Weight</th>
              <th scope="col">Critical</th>
              <th scope="col">Requirement</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Core</th>
              <td class="worked-weight"><strong>0.6</strong></td>
              <td class="worked-critical"><strong>Yes</strong></td>
              <td>Gives the source container, liquid color and state, and final funnel contents for each addition.</td>
            </tr>
            <tr>
              <th scope="row">Evidence</th>
              <td class="worked-weight"><strong>0.4</strong></td>
              <td class="worked-critical"><strong>No</strong></td>
              <td>Cites vessel posture, material flow, and the visible color change in the cake.</td>
            </tr>
          </tbody>
        </table>
      </section>
    `,
  },
  CT: {
    accent: "#3c62b5",
    tint: "#ebeef7",
    html: `
      <div class="worked-card">
        <h4 class="worked-title">Tracing a vial back from its final placement</h4>
        <div class="worked-row worked-question">
          <span aria-hidden="true" class="worked-badge">Q</span>
          <div class="worked-body">
            <p class="worked-prompt">At the end of the clip, the operator places a vial beside the others on the bench. What did the operator do with it earlier? Trace it to its final placement, citing timestamps and visual evidence.</p>
            <p class="worked-format"><strong>Format:</strong> Describe the vial’s path in chronological order. Give approximate timestamps and cite visible cues that link the same vial across the sequence.</p>
          </div>
        </div>
        <div class="worked-row worked-answer">
          <span aria-hidden="true" class="worked-badge">A</span>
          <div class="worked-body">
            <p class="worked-answer-title">At about 131–134 s, the operator holds the target vial beneath the syringe while three blue-capped vials stand on the bench. At 137–140 s, the operator caps the vial in hand. At 141–142 s, it is placed beside the other three.</p>
            <p class="worked-evidence"><strong>Evidence:</strong> Three blue-capped vials are already on the bench while the target vial is held beneath the syringe (131–134 s). The operator fits a blue cap to the vial in hand (137–140 s) and places it beside the other three (141–142 s).</p>
          </div>
        </div>
      </div>
      <section class="worked-scoring">
        <h4>Scoring Rubric</h4>
        <table class="worked-table worked-rubric">
          <thead>
            <tr>
              <th scope="col">Criterion</th>
              <th scope="col">Weight</th>
              <th scope="col">Critical</th>
              <th scope="col">Requirement</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Core</th>
              <td class="worked-weight"><strong>0.6</strong></td>
              <td class="worked-critical"><strong>Yes</strong></td>
              <td>Correctly traces the same vial from beneath the syringe through capping to its final placement beside the other vials.</td>
            </tr>
            <tr>
              <th scope="row">Evidence</th>
              <td class="worked-weight"><strong>0.4</strong></td>
              <td class="worked-critical"><strong>No</strong></td>
              <td>Cites approximate timestamps for the three stages and visible cues linking the vial across them, such as the target remaining in hand while the other capped vials are visible on the bench.</td>
            </tr>
          </tbody>
        </table>
      </section>
    `,
  },
  ES: {
    accent: "#8f3d78",
    tint: "#f3ebf0",
    html: `
      <div class="worked-card">
        <h4 class="worked-title">Judging whether the visible evidence supports a transfer</h4>
        <div class="worked-row worked-question">
          <span aria-hidden="true" class="worked-badge">Q</span>
          <div class="worked-body">
            <p class="worked-prompt">At 223–229 s, a white wash bottle is aimed at a white funnel containing yellow solid, then returned to the bench. Do these frames confirm that liquid from the bottle reached the yellow solid?</p>
            <ul class="worked-choices" style="--choice-columns:3">
              <li>Confirmed occurred</li>
              <li>Confirmed did not occur</li>
              <li>Insufficient evidence</li>
            </ul>
            <p class="worked-format"><strong>Format:</strong> Choose one judgment and state the decisive visible observation or evidence gap.</p>
          </div>
        </div>
        <div class="worked-row worked-answer">
          <span aria-hidden="true" class="worked-badge">A</span>
          <div class="worked-body">
            <p class="worked-answer-title">Insufficient evidence</p>
            <p class="worked-evidence"><strong>Evidence:</strong> The landing point of the wash liquid is unclear, and no visible change in the yellow solid confirms contact.</p>
          </div>
        </div>
      </div>
      <section class="worked-scoring">
        <h4>Scoring Rubric</h4>
        <table class="worked-table worked-rubric">
          <thead>
            <tr>
              <th scope="col">Criterion</th>
              <th scope="col">Weight</th>
              <th scope="col">Critical</th>
              <th scope="col">Requirement</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Core</th>
              <td class="worked-weight"><strong>0.6</strong></td>
              <td class="worked-critical"><strong>Yes</strong></td>
              <td>Selects one of the three observability judgments and identifies the deciding cue or gap.</td>
            </tr>
            <tr>
              <th scope="row">Evidence</th>
              <td class="worked-weight"><strong>0.4</strong></td>
              <td class="worked-critical"><strong>No</strong></td>
              <td>Identifies a specific visual gap that prevents confirmation of contact.</td>
            </tr>
          </tbody>
        </table>
      </section>
    `,
  },
  DCL: {
    accent: "#5e7c27",
    tint: "#edf0e8",
    html: `
      <div class="worked-card">
        <h4 class="worked-title">Finding all hotplate stirrers with visible displays</h4>
        <div class="worked-row worked-question">
          <span aria-hidden="true" class="worked-badge">Q</span>
          <div class="worked-body">
            <p class="worked-prompt">In overhead frame f000046, find every complete hotplate stirrer with a visible digital display and knob. Give each category and a box covering the heating surface and housing. Exclude heating modules without a visible display, stands, clamps, and tube racks.</p>
            <p class="worked-format"><strong>Format:</strong> Report one category and full visible [x1, y1, x2, y2] box per instance, normalized to 0–1000.</p>
          </div>
        </div>
        <div class="worked-row worked-answer">
          <span aria-hidden="true" class="worked-badge">A</span>
          <div class="worked-body">
            <p class="worked-answer-title">Two hotplate stirrers</p>
            <div class="worked-answer-grid">
              <span class="worked-ref" data-ref="0"></span>
              <div class="worked-reference-data">
                <p class="worked-reference-title"><strong>Normalized reference boxes</strong></p>
                <dl class="worked-ref-list">
                  <dt>1 hotplate stirrer</dt>
                  <dd>[203, 156, 325, 494]</dd>
                  <dt>2 hotplate stirrer</dt>
                  <dd>[331, 167, 444, 500]</dd>
                </dl>
                <p class="worked-evidence"><strong>Evidence:</strong> The left and middle units have visible displays and knobs. The third unit's front panel is occluded.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <section class="worked-scoring">
        <h4>Scoring Rubric</h4>
        <table class="worked-table worked-rubric">
          <thead>
            <tr>
              <th scope="col">Criterion</th>
              <th scope="col">Weight</th>
              <th scope="col">Critical</th>
              <th scope="col">Requirement</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Localization</th>
              <td class="worked-weight"><strong>—</strong></td>
              <td class="worked-critical"><strong>Yes</strong></td>
              <td>Match both qualifying full-device boxes.</td>
            </tr>
            <tr>
              <th scope="row">Task fields</th>
              <td class="worked-weight"><strong>—</strong></td>
              <td class="worked-critical"><strong>Yes</strong></td>
              <td>Use hotplate_stirrer and exclude units without a visible digital display.</td>
            </tr>
          </tbody>
        </table>
      </section>
    `,
  },
  CLC: {
    accent: "#22749e",
    tint: "#e8f0f5",
    html: `
      <div class="worked-card">
        <h4 class="worked-title">Counting wash bottles with visible solvent labels</h4>
        <div class="worked-row worked-question">
          <span aria-hidden="true" class="worked-badge">Q</span>
          <div class="worked-body">
            <p class="worked-prompt">In frame f000122, find all translucent plastic wash bottles with visible solvent labels such as DCM, EtOH, or H2O. Give the total and box each match. Exclude unlabeled bottles, glass reagent bottles, and other containers, including the beaker with white solid.</p>
            <p class="worked-format"><strong>Format:</strong> Give the count and one [x1, y1, x2, y2] box per qualifying wash bottle, normalized to 0–1000.</p>
          </div>
        </div>
        <div class="worked-row worked-answer">
          <span aria-hidden="true" class="worked-badge">A</span>
          <div class="worked-body">
            <p class="worked-answer-title">Three labeled wash bottles</p>
            <div class="worked-answer-grid">
              <span class="worked-ref" data-ref="0"></span>
              <div class="worked-reference-data">
                <p class="worked-reference-title"><strong>Normalized reference boxes</strong></p>
                <p class="worked-box-line">1 [214, 113, 389, 453]</p>
                <p class="worked-box-line">2 [723, 45, 925, 379]</p>
                <p class="worked-box-line">3 [172, 0, 292, 170]</p>
                <p class="worked-ref-note">Category: wash bottle</p>
                <p class="worked-evidence"><strong>Evidence:</strong> The three visible labels read DCM, EtOH, and H2O. The unlabeled translucent bottle and other vessel types are excluded.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <section class="worked-scoring">
        <h4>Scoring Rubric</h4>
        <table class="worked-table worked-rubric">
          <thead>
            <tr>
              <th scope="col">Criterion</th>
              <th scope="col">Weight</th>
              <th scope="col">Critical</th>
              <th scope="col">Requirement</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Localization</th>
              <td class="worked-weight"><strong>—</strong></td>
              <td class="worked-critical"><strong>Yes</strong></td>
              <td>Match the visible extent of every labeled wash bottle.</td>
            </tr>
            <tr>
              <th scope="row">Task fields</th>
              <td class="worked-weight"><strong>—</strong></td>
              <td class="worked-critical"><strong>Yes</strong></td>
              <td>Report a count of three and exclude nonqualifying containers.</td>
            </tr>
          </tbody>
        </table>
      </section>
    `,
  },
  HOL: {
    accent: "#6249a5",
    tint: "#eeebf6",
    html: `
      <div class="worked-card">
        <h4 class="worked-title">Two held objects with distinct hand roles</h4>
        <div class="worked-row worked-question">
          <span aria-hidden="true" class="worked-badge">Q</span>
          <div class="worked-body">
            <p class="worked-prompt">In frame f000155, locate the clear microcentrifuge tube and the syringe held by the operator. Which hand holds each object? Draw a tight bounding box around each object. Include the attached open lid in the tube box and the needle tip, hub, barrel, and plunger in the syringe box.</p>
            <p class="worked-format"><strong>Format:</strong> Give a category, a box normalized to 0–1000, and a hand role for each held object.</p>
          </div>
        </div>
        <div class="worked-row worked-answer">
          <span aria-hidden="true" class="worked-badge">A</span>
          <div class="worked-body">
            <p class="worked-answer-title">Left hand holds the tube, right hand holds the syringe</p>
            <div class="worked-answer-grid">
              <span class="worked-ref" data-ref="0"></span>
              <div class="worked-reference-data">
                <p class="worked-reference-title"><strong>Normalized reference boxes</strong></p>
                <dl class="worked-ref-list">
                  <dt>1 tube · held by left</dt>
                  <dd>[387, 425, 433, 492]</dd>
                  <dt>2 syringe · held by right</dt>
                  <dd>[540, 560, 805, 617]</dd>
                </dl>
                <p class="worked-evidence"><strong>Evidence:</strong> The left thumb and index finger grip the clear tube. The right hand grips the syringe barrel and plunger.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <section class="worked-scoring">
        <h4>Scoring Rubric</h4>
        <table class="worked-table worked-rubric">
          <thead>
            <tr>
              <th scope="col">Criterion</th>
              <th scope="col">Weight</th>
              <th scope="col">Critical</th>
              <th scope="col">Requirement</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Localization</th>
              <td class="worked-weight"><strong>—</strong></td>
              <td class="worked-critical"><strong>Yes</strong></td>
              <td>Box each held object's full visible extent, including the attached lid or syringe components.</td>
            </tr>
            <tr>
              <th scope="row">Task fields</th>
              <td class="worked-weight"><strong>—</strong></td>
              <td class="worked-critical"><strong>Yes</strong></td>
              <td>Assign held_by_left to the tube and held_by_right to the syringe.</td>
            </tr>
          </tbody>
        </table>
      </section>
    `,
  },
  DDR: {
    accent: "#906125",
    tint: "#f3ede8",
    html: `
      <div class="worked-card">
        <h4 class="worked-title">Linking each hotplate stirrer to its readout</h4>
        <div class="worked-row worked-question">
          <span aria-hidden="true" class="worked-badge">Q</span>
          <div class="worked-body">
            <p class="worked-prompt">In frame f000018, find each magnetic hotplate stirrer with a lit digital display. Box the entire device and its leftmost main numeric display. Read that number and leave the unit empty when no unit text is visible.</p>
            <p class="worked-format"><strong>Format:</strong> Give the device box and display box in 0–1000 coordinates, plus the number and visible unit.</p>
          </div>
        </div>
        <div class="worked-row worked-answer">
          <span aria-hidden="true" class="worked-badge">A</span>
          <div class="worked-body">
            <p class="worked-answer-title">Left readout 1000, right readout 800</p>
            <div class="worked-answer-grid">
              <span class="worked-ref" data-ref="0"></span>
              <div class="worked-reference-data">
                <p class="worked-reference-title"><strong>Normalized reference boxes</strong></p>
                <dl class="worked-ref-list">
                  <dt>1 Device [122, 682, 265, 1000]</dt>
                  <dd>Display [141, 902, 172, 946]</dd>
                  <dt>2 Device [568, 610, 702, 868]</dt>
                  <dd>Display [619, 793, 646, 830]</dd>
                </dl>
                <p class="worked-ref-note">Gold outlines mark the display regions.</p>
                <p class="worked-evidence"><strong>Evidence:</strong> Both devices are hotplate stirrer instances. The one with the red tube rack reads 1000, and the one with the metal block reads 800. Both unit fields are empty strings.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <section class="worked-scoring">
        <h4>Scoring Rubric</h4>
        <table class="worked-table worked-rubric">
          <thead>
            <tr>
              <th scope="col">Criterion</th>
              <th scope="col">Weight</th>
              <th scope="col">Critical</th>
              <th scope="col">Requirement</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Localization</th>
              <td class="worked-weight"><strong>—</strong></td>
              <td class="worked-critical"><strong>Yes</strong></td>
              <td>Match each whole-device box and leftmost numeric display region.</td>
            </tr>
            <tr>
              <th scope="row">Task fields</th>
              <td class="worked-weight"><strong>—</strong></td>
              <td class="worked-critical"><strong>Yes</strong></td>
              <td>Bind the correct reading to each device. Report an empty unit when none is visible.</td>
            </tr>
          </tbody>
        </table>
      </section>
    `,
  },
  COS: {
    accent: "#307364",
    tint: "#e9f0ef",
    html: `
      <div class="worked-card">
        <h4 class="worked-title">Binding the same sample tray across frames</h4>
        <div class="worked-row worked-question">
          <span aria-hidden="true" class="worked-badge">Q</span>
          <div class="worked-body">
            <p class="worked-prompt">The front tray with the gray handle occupies the same slot in the LCMS sample compartment in frames f000023 and f000025. Box it including the handle in each frame and state whether sample vials are visibly loaded.</p>
            <p class="worked-format"><strong>Format:</strong> Report one box normalized to 0–1000 and the visible loading state for each frame.</p>
          </div>
        </div>
        <div class="worked-row worked-answer">
          <span aria-hidden="true" class="worked-badge">A</span>
          <div class="worked-body">
            <p class="worked-answer-title">The same front tray is loaded with sample vials in both frames</p>
            <div class="worked-answer-grid worked-answer-pair">
              <figure>
                <span class="worked-ref" data-ref="0"></span>
                <figcaption>f000023 [547, 261, 666, 476]</figcaption>
              </figure>
              <figure>
                <span class="worked-ref" data-ref="1"></span>
                <figcaption>f000025 [441, 300, 572, 513]</figcaption>
              </figure>
            </div>
            <p class="worked-ref-note">Category: tube rack. State in both frames: contains sample vials.</p>
            <p class="worked-evidence"><strong>Evidence:</strong> The front slot, gray handle, and hole layout establish continuity. Blue-capped vials are visible in the tray in both frames.</p>
          </div>
        </div>
      </div>
      <section class="worked-scoring">
        <h4>Leaderboard Scoring</h4>
        <table class="worked-table worked-metrics">
          <tbody>
            <tr>
              <th scope="row">Metric</th>
              <td>100 × micro-F1 averaged over IoU thresholds from 0.50 to 0.95 in steps of 0.05.</td>
            </tr>
            <tr>
              <th scope="row">Pooling</th>
              <td>At each threshold, pool TP, FP, and FN across all spatial questions before computing F1.</td>
            </tr>
            <tr>
              <th scope="row">Identity check</th>
              <td>A true positive also requires the judges to verify the object's identity across frames.</td>
            </tr>
          </tbody>
        </table>
      </section>
    `,
  },
  ETL: {
    accent: "#496a86",
    tint: "#eceff2",
    html: `
      <div class="worked-card">
        <h4 class="worked-title">Localizing one flask attachment</h4>
        <div class="worked-row worked-question">
          <span aria-hidden="true" class="worked-badge">Q</span>
          <div class="worked-body">
            <p class="worked-prompt">In the fixed 0–120 s search window, localize attach evaporation flask to rotary evaporator. The flask mouth must visibly align with, engage, and be secured to the evaporation connection. Bringing the flask near the apparatus alone does not count.</p>
            <p class="worked-format"><strong>Format:</strong> Return [start, end] in absolute seconds of the original recording.</p>
          </div>
        </div>
        <div class="worked-row worked-answer">
          <span aria-hidden="true" class="worked-badge">A</span>
          <div class="worked-body">
            <p class="worked-answer-title">[39, 44] s</p>
            <p class="worked-evidence"><strong>Evidence (39–44 s):</strong> both hands align and seat the round-bottom flask at the joint, then hold it as it is secured. At 44 s, a hand moves toward the controls and the attachment ends.</p>
          </div>
        </div>
      </div>
      <section class="worked-scoring">
        <h4>Leaderboard Scoring</h4>
        <table class="worked-table worked-metrics">
          <tbody>
            <tr>
              <th scope="row">Metric</th>
              <td>100 × temporal IoU between the predicted and reference intervals.</td>
            </tr>
            <tr>
              <th scope="row">This example</th>
              <td>Returning [39, 44] seconds earns 100 points for this item.</td>
            </tr>
          </tbody>
        </table>
      </section>
    `,
  },
  ASI: {
    accent: "#b83f65",
    tint: "#f8eaef",
    html: `
      <div class="worked-card">
        <h4 class="worked-title">Recovering the observed order of four events</h4>
        <div class="worked-row worked-question">
          <span aria-hidden="true" class="worked-badge">Q</span>
          <div class="worked-body">
            <p class="worked-prompt">In the 0–165 s window sampled at 1 Hz, order the four events below as they actually occur. Which comes first, removal of the right glove or loading the tray? Are both hands gloved when the vial is loaded?</p>
            <ul class="worked-choices" style="--choice-columns:2">
              <li>A Load the blue-capped vial into the round tray</li>
              <li>B Mark the vial label with a black pen</li>
              <li>C Insert the syringe needle into the vial stopper</li>
              <li>D Use the bare left hand to remove the right glove</li>
            </ul>
            <p class="worked-format"><strong>Format:</strong> Give the letter sequence, compare D with A, and state the glove condition at loading.</p>
          </div>
        </div>
        <div class="worked-row worked-answer">
          <span aria-hidden="true" class="worked-badge">A</span>
          <div class="worked-body">
            <p class="worked-answer-title">B → C → D → A. Both hands are bare at loading.</p>
            <p class="worked-evidence"><strong>Evidence:</strong> (8–24 s) the right hand labels the vial. At 34–37 s the needle meets the stopper. The bare left hand removes the right glove at 117–122 s, before both bare hands load the vial at 152–158 s.</p>
          </div>
        </div>
      </div>
      <section class="worked-scoring">
        <h4>Scoring Rubric</h4>
        <table class="worked-table worked-rubric">
          <thead>
            <tr>
              <th scope="col">Criterion</th>
              <th scope="col">Weight</th>
              <th scope="col">Critical</th>
              <th scope="col">Requirement</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Core</th>
              <td class="worked-weight"><strong>0.6</strong></td>
              <td class="worked-critical"><strong>Yes</strong></td>
              <td>Gives the observed sequence, places glove removal before loading, and reports both hands bare.</td>
            </tr>
            <tr>
              <th scope="row">Evidence</th>
              <td class="worked-weight"><strong>0.4</strong></td>
              <td class="worked-critical"><strong>No</strong></td>
              <td>Cites the locating times and visible apparatus, vial, or glove state.</td>
            </tr>
          </tbody>
        </table>
      </section>
    `,
  },
  VSC: {
    accent: "#168651",
    tint: "#e7f2ed",
    html: `
      <div class="worked-card">
        <h4 class="worked-title">Segmenting a rotary evaporation workflow</h4>
        <div class="worked-row worked-question">
          <span aria-hidden="true" class="worked-badge">Q</span>
          <div class="worked-body">
            <p class="worked-prompt">Using the rotary evaporation action taxonomy, give the start, end, and label of every identifiable action segment in the full 0–140.68 s video. Gaps are allowed. Missing visible actions affects the score.</p>
            <p class="worked-format"><strong>Format:</strong> Return [start, end, action] in absolute seconds. Merge only adjacent segments with the same label.</p>
          </div>
        </div>
        <div class="worked-row worked-answer">
          <span aria-hidden="true" class="worked-badge">A</span>
          <div class="worked-body">
            <p class="worked-answer-title">Seven segments in temporal order</p>
            <table class="worked-table worked-segments">
              <thead>
                <tr>
                  <th scope="col">Time (s)</th>
                  <th scope="col">Action</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">0–12</th>
                  <td>other</td>
                </tr>
                <tr>
                  <th scope="row">12–25</th>
                  <td>remove evaporation flask from rotary evaporator</td>
                </tr>
                <tr>
                  <th scope="row">29–47</th>
                  <td>rinse and transfer solution to evaporation flask</td>
                </tr>
                <tr>
                  <th scope="row">47–57</th>
                  <td>attach evaporation flask to rotary evaporator</td>
                </tr>
                <tr>
                  <th scope="row">57–109</th>
                  <td>remove evaporation flask from rotary evaporator</td>
                </tr>
                <tr>
                  <th scope="row">109–123</th>
                  <td>attach evaporation flask to rotary evaporator</td>
                </tr>
                <tr>
                  <th scope="row">123–140.68</th>
                  <td>other</td>
                </tr>
              </tbody>
            </table>
            <p class="worked-evidence"><strong>Evidence:</strong> The flask is detached at 12–25 s, then reattached at 47–57 s after rinsing and solution transfer. It is detached again at 57–109 s and reattached at 109–123 s. The final frames show wiping and cleanup.</p>
          </div>
        </div>
      </div>
      <section class="worked-scoring">
        <h4>Leaderboard Scoring</h4>
        <table class="worked-table worked-metrics">
          <tbody>
            <tr>
              <th scope="row">Metric</th>
              <td>100 × joint temporal–action F1@0.5 for this question.</td>
            </tr>
            <tr>
              <th scope="row">Matching</th>
              <td>Segment matching uses both the action label and a temporal IoU threshold of 0.5.</td>
            </tr>
          </tbody>
        </table>
      </section>
    `,
  },
  AOL: {
    accent: "#53637b",
    tint: "#edeff0",
    html: `
      <div class="worked-card">
        <h4 class="worked-title">Finding repeated transfers of weighed solid</h4>
        <div class="worked-row worked-question">
          <span aria-hidden="true" class="worked-badge">Q</span>
          <div class="worked-body">
            <p class="worked-prompt">Find every occurrence of transfer solid in the full video. A transfer moves weighed solid from weighing paper or a boat into a target container. Report each start and end time.</p>
            <p class="worked-format"><strong>Format:</strong> Return all [start, end] pairs in absolute seconds. Merge only contiguous occurrences of the same action.</p>
          </div>
        </div>
        <div class="worked-row worked-answer">
          <span aria-hidden="true" class="worked-badge">A</span>
          <div class="worked-body">
            <p class="worked-answer-title">[[80, 98], [150, 170]] s</p>
            <p class="worked-evidence"><strong>Evidence:</strong> (80–98 s) the operator lifts the paper from the balance and folds it toward the vial in the left hand. At 150–170 s the paper is lifted and folded again to transfer solid into the target container.</p>
          </div>
        </div>
      </div>
      <section class="worked-scoring">
        <h4>Leaderboard Scoring</h4>
        <table class="worked-table worked-metrics">
          <tbody>
            <tr>
              <th scope="row">Metric</th>
              <td>100 × event F1@0.5 for this question.</td>
            </tr>
            <tr>
              <th scope="row">Matching</th>
              <td>Occurrences are matched at a temporal IoU threshold of 0.5. Missed and extra occurrences contribute false negatives and false positives, respectively.</td>
            </tr>
          </tbody>
        </table>
      </section>
    `,
  },
};
