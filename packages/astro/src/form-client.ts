/**
 * Client layer for the form-control Astro components (FileInput, RangeSlider,
 * ColorPicker, NumberInput, StrongPassword, CharacterCount, PinInput, Repeater,
 * SearchBox, Combobox, TimePicker): the framework-free @mitena-ui/dom
 * controllers, bound on load and again after HTMX swaps or view transitions.
 */
import {
  initCharacterCounts,
  initColorPickers,
  initComboboxes,
  initFileInputs,
  initNumberInputs,
  initPasswordToggles,
  initPinInputs,
  initRangeSliders,
  initRepeaters,
  initSearchBoxes,
  initStrongPasswords,
} from "@mitena-ui/dom";

const run = (root: ParentNode = document) => {
  for (const init of [initFileInputs, initRangeSliders, initColorPickers, initNumberInputs, initPasswordToggles, initStrongPasswords, initCharacterCounts, initPinInputs, initRepeaters, initSearchBoxes, initComboboxes]) init(root);
};

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => run(), { once: true });
else run();
document.addEventListener("htmx:afterSwap", (event) => run((event.target as Element | null) ?? document));
document.addEventListener("astro:page-load", () => run());
