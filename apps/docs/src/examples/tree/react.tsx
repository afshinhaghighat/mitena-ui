import { Tree, TreeBranch, TreeLeaf } from "@mitena-ui/react";
import { File, Folder } from "lucide-react";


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
