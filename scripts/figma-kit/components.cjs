// Builds the Mitena Button and Dialog component sets inside a Figma file.
// Inlined into design-kit/plugin/code.js by scripts/design-kit.ts, and
// exercised against a fake Figma API in scripts/figma-kit/components.test.mjs.
//
// Every fill, stroke, radius, gap, padding and height is bound to an ms/*
// variable, so switching a frame's Brand or Theme mode restyles the
// components exactly like data-mi-brand and data-mi-theme do in code. Variant
// options, text and boolean properties come from the registry (KIT), and each
// set's description carries its stable `miid:` for Code Connect and the MCP.

/* eslint-disable no-undef */
async function buildComponents(figma, KIT, variablesByName) {
  const v = (name) => {
    const variable = variablesByName.get(name);
    if (!variable) throw new Error("Missing variable " + name + ". Run the variables import first.");
    return variable;
  };
  const solid = (name, opacity) => {
    const paint = figma.variables.setBoundVariableForPaint({ type: "SOLID", color: { r: 0, g: 0, b: 0 }, opacity: opacity == null ? 1 : opacity }, "color", v(name));
    return [paint];
  };
  const bind = (node, field, name) => node.setBoundVariable(field, v(name));
  const bindRadius = (node, name) => ["topLeftRadius", "topRightRadius", "bottomLeftRadius", "bottomRightRadius"].forEach((f) => bind(node, f, name));
  const bindPadding = (node, x, y) => {
    if (x) ["paddingLeft", "paddingRight"].forEach((f) => bind(node, f, x));
    if (y) ["paddingTop", "paddingBottom"].forEach((f) => bind(node, f, y));
  };

  // Fonts: the kit's own families, with Inter as a fallback so the plugin never fails on a missing font.
  const fonts = {};
  async function font(family, style) {
    const key = family + "/" + style;
    if (fonts[key]) return fonts[key];
    for (const candidate of [{ family, style }, { family: "Inter", style }, { family: "Inter", style: "Regular" }]) {
      try {
        await figma.loadFontAsync(candidate);
        fonts[key] = candidate;
        return candidate;
      } catch (error) {
        // try the next candidate
      }
    }
    throw new Error("No usable font for " + key);
  }
  async function text(characters, options) {
    const node = figma.createText();
    node.fontName = await font(options.family, options.style);
    node.characters = characters;
    bind(node, "fontSize", options.size);
    node.fills = solid(options.color);
    node.name = options.name || characters;
    return node;
  }

  let page = figma.root.children.find((p) => p.name === "Components");
  if (!page) {
    page = figma.createPage();
    page.name = "Components";
  }
  if (figma.setCurrentPageAsync) await figma.setCurrentPageAsync(page);
  // Re-running replaces the sets this plugin made, matched by their miid.
  for (const node of [...page.children]) {
    if (node.type === "COMPONENT_SET" && /miid:mitena\/(button|dialog)\b/.test(node.description || "")) node.remove();
  }

  const option = (property, label) => {
    if (!property.options.includes(label)) throw new Error(property.name + " has no option " + label);
    return label;
  };

  // ------------------------------------------------------------ Button
  const button = KIT.button;
  const INTENT = {
    Primary: { bg: "ms/button/primary-bg", fg: "ms/button/primary-text" },
    Secondary: { bg: "ms/button/secondary-bg", fg: "ms/button/secondary-text", stroke: "ms/action" },
    Ghost: { bg: null, fg: "ms/button/ghost-text" },
    Danger: { bg: "ms/button/danger-bg", fg: "ms/button/danger-text" },
  };
  const SIZE = {
    Small: { height: "ms/button/height-sm", pad: "ms/button/padding-x-sm", text: "ms/button/font-size-sm" },
    Medium: { height: "ms/button/height-md", pad: "ms/button/padding-x-md", text: "ms/button/font-size-md" },
    Large: { height: "ms/button/height-lg", pad: "ms/button/padding-x-lg", text: "ms/button/font-size-lg" },
  };
  const buttonVariants = [];
  for (const intent of button.variants.Intent.options) {
    for (const size of button.variants.Size.options) {
      const look = INTENT[intent];
      const dims = SIZE[size];
      if (!look || !dims) throw new Error("No Button style for " + intent + "/" + size);
      const c = figma.createComponent();
      c.name = button.variants.Intent.name + "=" + option(button.variants.Intent, intent) + ", " + button.variants.Size.name + "=" + option(button.variants.Size, size);
      c.layoutMode = "HORIZONTAL";
      c.primaryAxisAlignItems = "CENTER";
      c.counterAxisAlignItems = "CENTER";
      c.primaryAxisSizingMode = "AUTO";
      c.counterAxisSizingMode = "FIXED";
      c.resize(120, 40);
      bind(c, "height", dims.height);
      bindPadding(c, dims.pad, null);
      bind(c, "itemSpacing", "ms/button/gap");
      bindRadius(c, "ms/button/radius");
      c.fills = look.bg ? solid(look.bg) : [];
      if (look.stroke) {
        c.strokes = solid(look.stroke, 0.22);
        c.strokeWeight = 1;
      }
      const spinner = figma.createEllipse();
      spinner.name = "Loading indicator";
      spinner.resize(14, 14);
      spinner.fills = [];
      spinner.strokes = solid(look.fg);
      spinner.strokeWeight = 2;
      spinner.arcData = { startingAngle: 0, endingAngle: Math.PI * 1.5, innerRadius: 0.8 };
      spinner.visible = false;
      c.appendChild(spinner);
      c.appendChild(await text("Button", { family: "DM Sans", style: "SemiBold", size: dims.text, color: look.fg, name: "Label" }));
      const veil = figma.createRectangle();
      veil.name = "Disabled veil";
      c.appendChild(veil);
      veil.layoutPositioning = "ABSOLUTE";
      veil.constraints = { horizontal: "STRETCH", vertical: "STRETCH" };
      veil.x = 0;
      veil.y = 0;
      veil.resize(c.width, c.height);
      veil.fills = solid("ms/surface", 0.5);
      veil.visible = false;
      buttonVariants.push(c);
    }
  }
  const buttonSet = figma.combineAsVariants(buttonVariants, page);
  buttonSet.name = button.componentSet;
  buttonSet.description = button.description;
  layoutGrid(buttonSet, 640);
  const label = buttonSet.addComponentProperty(button.text.Label, "TEXT", "Button");
  const loading = buttonSet.addComponentProperty(button.booleans.Loading, "BOOLEAN", false);
  const disabled = buttonSet.addComponentProperty(button.booleans.Disabled, "BOOLEAN", false);
  for (const variant of buttonSet.children) {
    variant.findOne((n) => n.name === "Label").componentPropertyReferences = { characters: label };
    variant.findOne((n) => n.name === "Loading indicator").componentPropertyReferences = { visible: loading };
    variant.findOne((n) => n.name === "Disabled veil").componentPropertyReferences = { visible: disabled };
  }
  const buttonVariant = (intent, size) => buttonSet.children.find((n) => n.name === button.variants.Intent.name + "=" + intent + ", " + button.variants.Size.name + "=" + size);

  // ------------------------------------------------------------ Dialog
  const dialog = KIT.dialog;
  const WIDTH = { Small: 384, Medium: 560, Large: 768 };
  const dialogVariants = [];
  for (const placement of dialog.variants.Placement.options) {
    for (const size of dialog.variants.Size.options) {
      const drawer = placement !== "Center";
      const c = figma.createComponent();
      c.name = dialog.variants.Size.name + "=" + option(dialog.variants.Size, size) + ", " + dialog.variants.Placement.name + "=" + option(dialog.variants.Placement, placement);
      c.layoutMode = "VERTICAL";
      c.primaryAxisSizingMode = drawer ? "FIXED" : "AUTO";
      c.counterAxisSizingMode = "FIXED";
      c.resize(drawer ? Math.min(WIDTH[size], 480) : WIDTH[size], drawer ? 640 : 240);
      bind(c, "itemSpacing", "ms/space/5");
      bindPadding(c, "ms/dialog/padding", "ms/dialog/padding");
      if (drawer) c.cornerRadius = 0;
      else bindRadius(c, "ms/dialog/radius");
      c.fills = solid("ms/surface-raised");
      c.strokes = solid("ms/border");
      c.strokeWeight = 1;
      c.effects = [{ type: "DROP_SHADOW", color: { r: 0.06, g: 0.09, b: 0.16, a: 0.18 }, offset: { x: 0, y: 24 }, radius: 64, spread: -12, visible: true, blendMode: "NORMAL" }];

      const header = figma.createFrame();
      header.name = "Header";
      header.layoutMode = "HORIZONTAL";
      header.fills = [];
      bind(header, "itemSpacing", "ms/space/4");
      const heading = figma.createFrame();
      heading.name = "Heading";
      heading.layoutMode = "VERTICAL";
      heading.fills = [];
      bind(heading, "itemSpacing", "ms/space/1");
      heading.appendChild(await text("Invite a teammate", { family: "Montserrat", style: "Bold", size: "ms/font/size/xl", color: "ms/text", name: "Title" }));
      heading.appendChild(await text("They get an email with a link to join.", { family: "DM Sans", style: "Regular", size: "ms/font/size/sm", color: "ms/text-muted", name: "Description" }));
      header.appendChild(heading);
      heading.layoutGrow = 1;
      const close = figma.createFrame();
      close.name = "Close";
      close.resize(32, 32);
      close.layoutMode = "HORIZONTAL";
      close.primaryAxisAlignItems = "CENTER";
      close.counterAxisAlignItems = "CENTER";
      close.fills = [];
      bindRadius(close, "ms/button/radius");
      close.appendChild(await text("×", { family: "DM Sans", style: "Regular", size: "ms/font/size/lg", color: "ms/text-muted", name: "Close icon" }));
      header.appendChild(close);
      c.appendChild(header);
      header.layoutAlign = "STRETCH";

      const body = await text("Dialog content goes here. Swap this layer for fields, text or any kit instances.", { family: "DM Sans", style: "Regular", size: "ms/font/size/md", color: "ms/text", name: "Body" });
      c.appendChild(body);
      body.layoutAlign = "STRETCH";
      body.textAutoResize = "HEIGHT";
      if (drawer) body.layoutGrow = 1;

      const footer = figma.createFrame();
      footer.name = "Footer";
      footer.layoutMode = "HORIZONTAL";
      footer.primaryAxisAlignItems = "MAX";
      footer.fills = [];
      bind(footer, "itemSpacing", "ms/space/3");
      const cancel = buttonVariant("Ghost", "Medium").createInstance();
      cancel.setProperties({ [label]: "Cancel" });
      const confirm = buttonVariant("Primary", "Medium").createInstance();
      confirm.setProperties({ [label]: "Send invite" });
      footer.appendChild(cancel);
      footer.appendChild(confirm);
      c.appendChild(footer);
      footer.layoutAlign = "STRETCH";
      dialogVariants.push(c);
    }
  }
  const dialogSet = figma.combineAsVariants(dialogVariants, page);
  dialogSet.name = dialog.componentSet;
  dialogSet.description = dialog.description;
  layoutGrid(dialogSet, 2400);
  const title = dialogSet.addComponentProperty(dialog.text.Title, "TEXT", "Invite a teammate");
  const description = dialogSet.addComponentProperty(dialog.text.Description, "TEXT", "They get an email with a link to join.");
  for (const variant of dialogSet.children) {
    variant.findOne((n) => n.name === "Title").componentPropertyReferences = { characters: title };
    variant.findOne((n) => n.name === "Description").componentPropertyReferences = { characters: description };
  }
  dialogSet.y = buttonSet.y + buttonSet.height + 160;

  // Behavior a mockup cannot show goes next to each set as a note.
  for (const [set, spec] of [[buttonSet, button], [dialogSet, dialog]]) {
    const note = await text(spec.behaviorNotes.map((n) => "• " + n).join("\n"), { family: "DM Sans", style: "Regular", size: "ms/font/size/sm", color: "ms/text-muted", name: spec.componentSet + " behavior notes" });
    page.appendChild(note);
    note.x = set.x + set.width + 80;
    note.y = set.y;
  }

  return { button: buttonSet.children.length, dialog: dialogSet.children.length };

  function layoutGrid(set, width) {
    set.layoutMode = "HORIZONTAL";
    set.layoutWrap = "WRAP";
    set.primaryAxisSizingMode = "FIXED";
    set.counterAxisSizingMode = "AUTO";
    set.resize(width, set.height || 100);
    set.itemSpacing = 24;
    set.counterAxisSpacing = 24;
    set.paddingLeft = set.paddingRight = set.paddingTop = set.paddingBottom = 32;
    set.fills = solid("ms/surface");
    set.cornerRadius = 16;
  }
}

if (typeof module !== "undefined") module.exports = { buildComponents };
