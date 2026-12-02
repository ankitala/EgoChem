// Ordered as in appendix figures 5–19. Each reel contains the 15 original photographs.
(() => {
  const phaseActions = {
    "weighing": [
      { id: "W01", name: "Prepare balance for weighing", figure: 5, folder: "w01-prepare-balance-for-weighing" },
      { id: "W02", name: "Weigh solid sample", figure: 5, folder: "w02-weigh-solid-sample" },
      { id: "W03", name: "Transfer solid", figure: 5, folder: "w03-transfer-solid" },
      { id: "W04", name: "Mark weighed sample", figure: 5, folder: "w04-mark-weighed-sample" },
    ],
    "reaction-setup": [
      { id: "R01", name: "Prepare reaction vessel", figure: 6, folder: "r01-prepare-reaction-vessel" },
      { id: "R02", name: "Transfer and add small-volume liquid", figure: 6, folder: "r02-transfer-and-add-small-volume-liquid" },
      { id: "R03", name: "Measure liquid for addition", figure: 6, folder: "r03-measure-liquid-for-addition" },
      { id: "R04", name: "Add liquid to reaction", figure: 6, folder: "r04-add-liquid-to-reaction" },
      { id: "R05", name: "Add solid to reaction", figure: 6, folder: "r05-add-solid-to-reaction" },
      { id: "R06", name: "Swirl or mix container", figure: 6, folder: "r06-swirl-or-mix-container" },
      { id: "R07", name: "Reaction condition setup", figure: 7, folder: "r07-reaction-condition-setup" },
      { id: "R08", name: "Control temperature with bath", figure: 7, folder: "r08-control-temperature-with-bath" },
      { id: "R09", name: "Add liquid dropwise during reaction", figure: 7, folder: "r09-add-liquid-dropwise-during-reaction" },
      { id: "R10", name: "Seal and start reaction", figure: 7, folder: "r10-seal-and-start-reaction" },
    ],
    "filtration": [
      { id: "F01", name: "Prepare filter apparatus", figure: 8, folder: "f01-prepare-filter-apparatus" },
      { id: "F02", name: "Pour mixture to filter", figure: 8, folder: "f02-pour-mixture-to-filter" },
      { id: "F03", name: "Rinse container", figure: 8, folder: "f03-rinse-container" },
      { id: "F04", name: "Wash filter cake", figure: 8, folder: "f04-wash-filter-cake" },
      { id: "F05", name: "Vacuum dry filter cake", figure: 8, folder: "f05-vacuum-dry-filter-cake" },
      { id: "F06", name: "Collect solid or filtrate", figure: 8, note: "Collected filtrate shown", folder: "f06-collect-solid-or-filtrate" },
    ],
    "extraction": [
      { id: "E01", name: "Transfer liquid to separatory funnel", figure: 9, folder: "e01-transfer-liquid-to-separatory-funnel" },
      { id: "E02", name: "Rinse container", figure: 9, folder: "e02-rinse-container" },
      { id: "E03", name: "Add extraction or wash solvent", figure: 9, folder: "e03-add-extraction-or-wash-solvent" },
      { id: "E04", name: "Mix and vent separatory funnel", figure: 9, note: "Mixing shown", folder: "e04-mix-and-vent-separatory-funnel" },
      { id: "E05", name: "Allow phase separation", figure: 9, folder: "e05-allow-phase-separation" },
      { id: "E06", name: "Drain lower phase", figure: 9, folder: "e06-drain-lower-phase" },
      { id: "E07", name: "Collect upper phase", figure: 10, folder: "e07-collect-upper-phase" },
    ],
    "tlc": [
      { id: "T01", name: "Prepare TLC plate", figure: 11, folder: "t01-prepare-tlc-plate" },
      { id: "T02", name: "Spot TLC plate", figure: 11, folder: "t02-spot-tlc-plate" },
      { id: "T03", name: "Dry TLC plate", figure: 11, folder: "t03-dry-tlc-plate" },
      { id: "T04", name: "Prepare TLC developing solvent", figure: 11, folder: "t04-prepare-tlc-developing-solvent" },
      { id: "T05", name: "Place TLC plate in developing solvent", figure: 12, folder: "t05-place-tlc-plate-in-developing-solvent" },
      { id: "T06", name: "Mark TLC solvent front", figure: 12, folder: "t06-mark-tlc-solvent-front" },
      { id: "T07", name: "Observe TLC under UV", figure: 13, folder: "t07-observe-tlc-under-uv" },
    ],
    "rotary-evaporation": [
      { id: "V01", name: "Collect solution for rotary evaporation", figure: 14, folder: "v01-collect-solution-for-rotary-evaporation" },
      { id: "V02", name: "Rinse and transfer solution to evaporation flask", figure: 14, folder: "v02-rinse-and-transfer-solution-to-evaporation-flask" },
      { id: "V03", name: "Prepare rotary evaporator", figure: 14, folder: "v03-prepare-rotary-evaporator" },
      { id: "V04", name: "Attach evaporation flask to rotary evaporator", figure: 14, folder: "v04-attach-evaporation-flask-to-rotary-evaporator" },
      { id: "V05", name: "Lower evaporation flask into water bath", figure: 14, folder: "v05-lower-evaporation-flask-into-water-bath" },
      { id: "V06", name: "Preset rotary evaporation parameters", figure: 14, folder: "v06-preset-rotary-evaporation-parameters" },
      { id: "V07", name: "Adjust rotary evaporation process", figure: 15, folder: "v07-adjust-rotary-evaporation-process" },
      { id: "V08", name: "Stop rotary evaporation", figure: 15, folder: "v08-stop-rotary-evaporation" },
      { id: "V09", name: "Vent rotary evaporator", figure: 15, folder: "v09-vent-rotary-evaporator" },
      { id: "V10", name: "Remove evaporation flask from rotary evaporator", figure: 15, folder: "v10-remove-evaporation-flask-from-rotary-evaporator" },
    ],
    "sample-preparation": [
      { id: "S01", name: "Add solvent to sample container", figure: 16, folder: "s01-add-solvent-to-sample-container" },
      { id: "S02", name: "Pipette sample solution", figure: 16, folder: "s02-pipette-sample-solution" },
      { id: "S03", name: "Dissolve sample by shaking", figure: 17, folder: "s03-dissolve-sample-by-shaking" },
      { id: "S04", name: "Filter sample solution", figure: 17, folder: "s04-filter-sample-solution" },
      { id: "S05", name: "Transfer to sample vial", figure: 17, folder: "s05-transfer-to-sample-vial" },
      { id: "S06", name: "Transfer to NMR tube", figure: 17, folder: "s06-transfer-to-nmr-tube" },
      { id: "S07", name: "Finish sample container", figure: 18, folder: "s07-finish-sample-container" },
    ],
    "column-chromatography": [
      { id: "C01", name: "Load dry-loaded sample into sample cartridge", figure: 19, folder: "c01-load-dry-loaded-sample-into-sample-cartridge" },
      { id: "C02", name: "Set automated column chromatography parameters", figure: 19, folder: "c02-set-automated-column-chromatography-parameters" },
      { id: "C03", name: "Wet and equilibrate column", figure: 19, folder: "c03-wet-and-equilibrate-column" },
      { id: "C04", name: "Install sample cartridge on chromatography system", figure: 19, folder: "c04-install-sample-cartridge-on-chromatography-system" },
      { id: "C05", name: "Arrange collection tubes", figure: 19, folder: "c05-arrange-collection-tubes" },
    ],
  };

  const catalog = {};
  for (const [phase, actions] of Object.entries(phaseActions)) {
    catalog[phase] = actions.map(({ folder, ...action }) => {
      const frames = Array.from({ length: 15 }, (_, index) => {
        const number = String(index + 1).padStart(2, "0");
        return { src: `media/action-frames/${phase}/${folder}/frame-${number}.jpg` };
      });
      return { ...action, frames };
    });
  }
  window.EgoActionFrames = catalog;
})();
