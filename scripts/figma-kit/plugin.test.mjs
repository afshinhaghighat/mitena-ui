// Runs the generated Figma plugin (design-kit/plugin/code.js) against a small
// fake of the Figma plugin API, so CI can prove it imports every variable and
// builds the Button and Dialog sets with bound variables, without Figma.
// Usage: node --test scripts/figma-kit/
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import vm from "node:vm";

const code = readFileSync(new URL("../../design-kit/plugin/code.js", import.meta.url), "utf8");
const registry = JSON.parse(readFileSync(new URL("../../packages/registry/src/data/registry.json", import.meta.url), "utf8"));

function fakeFigma({ fontsAvailable = ["DM Sans", "Montserrat", "Inter"] } = {}) {
  let ids = 0;
  const state = { closed: null, collections: [], variables: [], pages: [] };

  class Node {
    constructor(type) {
      this.type = type;
      this.id = `${type}:${++ids}`;
      this.name = type;
      this.children = [];
      this.parent = null;
      this.bound = {};
      this.visible = true;
      this.width = 100;
      this.height = 100;
      this.x = 0;
      this.y = 0;
      this.fills = [];
      this.strokes = [];
      this.componentPropertyReferences = null;
    }
    appendChild(child) {
      if (child.parent) child.parent.children.splice(child.parent.children.indexOf(child), 1);
      child.parent = this;
      this.children.push(child);
    }
    remove() {
      if (this.parent) this.parent.children.splice(this.parent.children.indexOf(this), 1);
      this.parent = null;
    }
    resize(w, h) {
      this.width = w;
      this.height = h;
    }
    setBoundVariable(field, variable) {
      assert.ok(variable?.name, `binding ${field} needs a variable`);
      this.bound[field] = variable.name;
    }
    findOne(predicate) {
      for (const child of this.children) {
        if (predicate(child)) return child;
        const found = child.findOne?.(predicate);
        if (found) return found;
      }
      return null;
    }
    findAll(predicate) {
      return this.children.flatMap((c) => [...(predicate(c) ? [c] : []), ...c.findAll(predicate)]);
    }
  }
  class Text extends Node {
    constructor() {
      super("TEXT");
      this._characters = "";
    }
    set characters(value) {
      assert.ok(this.fontName && state.loaded.has(`${this.fontName.family}/${this.fontName.style}`), "font must be loaded before setting characters");
      this._characters = value;
    }
    get characters() {
      return this._characters;
    }
  }
  class Component extends Node {
    constructor() {
      super("COMPONENT");
    }
    createInstance() {
      const instance = new Node("INSTANCE");
      instance.mainComponent = this;
      instance.properties = {};
      instance.setProperties = (props) => {
        for (const key of Object.keys(props)) assert.ok(this.parent.definitions[key], `unknown property ${key}`);
        Object.assign(instance.properties, props);
      };
      return instance;
    }
  }
  class ComponentSet extends Node {
    constructor() {
      super("COMPONENT_SET");
      this.definitions = {};
      this.description = "";
    }
    addComponentProperty(name, type, defaultValue) {
      const key = `${name}#${++ids}:0`;
      this.definitions[key] = { type, defaultValue };
      return key;
    }
  }
  class Page extends Node {
    constructor() {
      super("PAGE");
    }
  }
  state.loaded = new Set();
  const root = new Node("DOCUMENT");
  const first = new Page();
  first.name = "Page 1";
  root.appendChild(first);

  const figma = {
    root,
    currentPage: first,
    viewport: { scrollAndZoomIntoView() {} },
    async setCurrentPageAsync(page) {
      figma.currentPage = page;
    },
    async loadFontAsync(font) {
      if (!fontsAvailable.includes(font.family)) throw new Error(`font ${font.family} not available`);
      state.loaded.add(`${font.family}/${font.style}`);
    },
    createPage() {
      const page = new Page();
      root.appendChild(page);
      return page;
    },
    createComponent: () => new Component(),
    createFrame: () => new Node("FRAME"),
    createText: () => new Text(),
    createEllipse: () => new Node("ELLIPSE"),
    createRectangle: () => new Node("RECTANGLE"),
    combineAsVariants(components, parent) {
      assert.ok(components.length > 0);
      const set = new ComponentSet();
      for (const c of components) set.appendChild(c);
      parent.appendChild(set);
      return set;
    },
    closePlugin(message) {
      state.closed = message;
    },
    variables: {
      async getLocalVariableCollectionsAsync() {
        return state.collections;
      },
      async getLocalVariablesAsync() {
        return state.variables;
      },
      createVariableCollection(name) {
        const collection = {
          id: `col:${++ids}`,
          name,
          modes: [{ modeId: `m:${++ids}`, name: "Mode 1" }],
          renameMode(modeId, newName) {
            collection.modes.find((m) => m.modeId === modeId).name = newName;
          },
          addMode(modeName) {
            const mode = { modeId: `m:${++ids}`, name: modeName };
            collection.modes.push(mode);
            return mode.modeId;
          },
        };
        state.collections.push(collection);
        return collection;
      },
      createVariable(name, collection, resolvedType) {
        const variable = {
          id: `var:${++ids}`,
          name,
          variableCollectionId: collection.id,
          resolvedType,
          values: {},
          setVariableCodeSyntax(platform, syntax) {
            variable.codeSyntax = { [platform]: syntax };
          },
          setValueForMode(modeId, value) {
            variable.values[modeId] = value;
          },
        };
        state.variables.push(variable);
        return variable;
      },
      createVariableAlias: (variable) => ({ type: "VARIABLE_ALIAS", id: variable.id }),
      setBoundVariableForPaint(paint, field, variable) {
        assert.equal(field, "color");
        assert.ok(variable?.name, "paint needs a variable");
        return { ...paint, boundVariables: { color: { type: "VARIABLE_ALIAS", id: variable.id, name: variable.name } } };
      },
    },
  };
  return { figma, state };
}

async function run(fake) {
  const done = new Promise((resolve) => {
    const close = fake.figma.closePlugin;
    fake.figma.closePlugin = (message) => {
      close(message);
      resolve(message);
    };
  });
  vm.runInNewContext(code, { figma: fake.figma, console });
  return done;
}

const componentsPage = (figma) => figma.root.children.find((p) => p.name === "Components");

test("imports the variables and builds Button and Dialog from the registry", async () => {
  const fake = fakeFigma();
  const message = await run(fake);
  assert.match(message, /^Mitena UI: \d+ variables in 5 collections, 12 Button and 9 Dialog variants are up to date\.$/, message);

  const page = componentsPage(fake.figma);
  const sets = page.children.filter((n) => n.type === "COMPONENT_SET");
  assert.deepEqual(sets.map((s) => s.name), ["Button", "Dialog"]);
  const [button, dialog] = sets;
  assert.equal(button.description, "miid:mitena/button");
  assert.equal(dialog.description, "miid:mitena/dialog");

  // Variant names match the registry's Figma property options exactly.
  const figmaProps = (id) => registry.components.find((c) => c.id === id).figma.properties;
  const intents = Object.keys(figmaProps("mitena/button").Intent.values);
  const sizes = Object.keys(figmaProps("mitena/button").Size.values);
  assert.deepEqual(new Set(button.children.map((c) => c.name)), new Set(intents.flatMap((i) => sizes.map((s) => `Intent=${i}, Size=${s}`))));
  assert.deepEqual(Object.values(button.definitions).map((d) => d.type).sort(), ["BOOLEAN", "BOOLEAN", "TEXT"]);
  assert.deepEqual(Object.keys(button.definitions).map((k) => k.split("#")[0]).sort(), ["Disabled", "Label", "Loading"]);

  // Styling is bound to ms/* variables, not hard-coded.
  const primary = button.children.find((c) => c.name === "Intent=Primary, Size=Medium");
  assert.equal(primary.fills[0].boundVariables.color.name, "ms/button/primary-bg");
  assert.equal(primary.bound.height, "ms/button/height-md");
  assert.equal(primary.bound.topLeftRadius, "ms/button/radius");
  assert.equal(primary.bound.paddingLeft, "ms/button/padding-x-md");
  assert.equal(primary.findOne((n) => n.name === "Label").fills[0].boundVariables.color.name, "ms/button/primary-text");
  assert.ok(primary.findOne((n) => n.name === "Label").componentPropertyReferences.characters.startsWith("Label#"));
  assert.ok(primary.findOne((n) => n.name === "Loading indicator").componentPropertyReferences.visible.startsWith("Loading#"));
  assert.equal(button.children.find((c) => c.name === "Intent=Ghost, Size=Small").fills.length, 0);

  // Dialogs use Button instances for their actions and bind their surface.
  const medium = dialog.children.find((c) => c.name === "Size=Medium, Placement=Center");
  assert.equal(medium.fills[0].boundVariables.color.name, "ms/surface-raised");
  assert.equal(medium.bound.topLeftRadius, "ms/dialog/radius");
  const actions = medium.findAll((n) => n.type === "INSTANCE");
  assert.deepEqual(actions.map((a) => a.mainComponent.name), ["Intent=Ghost, Size=Medium", "Intent=Primary, Size=Medium"]);
  assert.deepEqual(actions.map((a) => Object.values(a.properties)[0]), ["Cancel", "Send invite"]);
  assert.ok(dialog.children.find((c) => c.name === "Size=Small, Placement=End"), "drawer placements are built too");

  // Behavior notes sit next to each set.
  assert.equal(page.children.filter((n) => n.type === "TEXT" && n.name.endsWith("behavior notes")).length, 2);
});

test("running it again replaces its own sets instead of duplicating them", async () => {
  const fake = fakeFigma();
  await run(fake);
  await run(fake);
  const sets = componentsPage(fake.figma).children.filter((n) => n.type === "COMPONENT_SET");
  assert.deepEqual(sets.map((s) => s.name), ["Button", "Dialog"]);
  const names = fake.state.variables.map((v) => v.name);
  assert.equal(new Set(names).size, names.length, "variables are updated by name, not duplicated");
});

test("falls back to Inter when the kit fonts are not installed", async () => {
  const fake = fakeFigma({ fontsAvailable: ["Inter"] });
  const message = await run(fake);
  assert.match(message, /12 Button and 9 Dialog variants/);
});
