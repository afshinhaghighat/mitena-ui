import { createComponent, provideZonelessChangeDetection, type Type } from "@angular/core";
import { createApplication } from "@angular/platform-browser";

const modules = import.meta.glob<{ default: Type<unknown> }>("../examples/*/angular.ts");
let app: ReturnType<typeof createApplication> | undefined;

/** Renders the Angular example for `slug` inside `host`, sharing one application. */
export async function mountAngularExample(host: HTMLElement, slug: string): Promise<void> {
  const load = modules[`../examples/${slug}/angular.ts`];
  if (!load) {
    host.textContent = `Missing example: ${slug}`;
    return;
  }
  const [{ default: Example }, appRef] = await Promise.all([load(), (app ??= createApplication({ providers: [provideZonelessChangeDetection()] }))]);
  const mount = document.createElement("div");
  host.replaceChildren(mount);
  const ref = createComponent(Example, { environmentInjector: appRef.injector, hostElement: mount });
  appRef.attachView(ref.hostView);
}
