/**
 * Loads the JIT compiler before any Angular code is evaluated: partial
 * declarations in @mitena-ui/angular and @angular/common are linked the moment
 * their modules run, so the compiler must already be registered.
 */
export async function mountAngularExample(host: HTMLElement, slug: string): Promise<void> {
  await import("@angular/compiler");
  const { mountAngularExample: mount } = await import("./angular-mount.ts");
  await mount(host, slug);
}
