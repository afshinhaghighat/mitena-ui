import { Tree, TreeBranch, TreeLeaf } from "@mitena-ui/react";

const Folder = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M2.5 5.5a1.5 1.5 0 0 1 1.5-1.5h3.5l2 2H16a1.5 1.5 0 0 1 1.5 1.5v7A1.5 1.5 0 0 1 16 16H4a1.5 1.5 0 0 1-1.5-1.5v-9Z" strokeLinejoin="round"/></svg>
);
const File = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M11.5 2.5H6A1.5 1.5 0 0 0 4.5 4v12A1.5 1.5 0 0 0 6 17.5h8a1.5 1.5 0 0 0 1.5-1.5V6.5l-4-4Z" strokeLinejoin="round"/><path d="M11.5 2.5v4h4" strokeLinejoin="round"/></svg>
);

export default function Example() {
  return (
    <Tree aria-label="Project files" style={{ maxWidth: 320 }}>
      <TreeBranch label="src" icon={<Folder />} defaultOpen>
        <TreeBranch label="components" icon={<Folder />} meta="3" defaultOpen>
          <TreeLeaf label="Button.tsx" icon={<File />} href="#button" current />
          <TreeLeaf label="Dialog.tsx" icon={<File />} href="#dialog" />
          <TreeLeaf label="Tabs.tsx" icon={<File />} href="#tabs" />
        </TreeBranch>
        <TreeBranch label="styles" icon={<Folder />} meta="2">
          <TreeLeaf label="tokens.css" icon={<File />} href="#tokens" />
          <TreeLeaf label="theme.css" icon={<File />} href="#theme" />
        </TreeBranch>
        <TreeLeaf label="index.ts" icon={<File />} href="#index" />
      </TreeBranch>
      <TreeLeaf label="package.json" icon={<File />} href="#package" meta="2 KB" />
    </Tree>
  );
}
