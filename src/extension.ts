import * as vscode from "vscode";

export function activate(context: vscode.ExtensionContext) {
  // TODO: Do it right, use disposable
  // context.subscriptions.push(disposable);
  vscode.window.registerUriHandler({
    async handleUri(uri: vscode.Uri) {
      const path = uri.path;
      const [repoPath, filePath] = path.split(/\/-\/blob\/[^/]+(?=\/)/);

      const repoToFolder = vscode.workspace.getConfiguration("codelink").get<{ [key: string]: string }>("repoFolderMapping") || {};

      vscode.window.showErrorMessage(repoToFolder.toString());

      const folderPath = repoToFolder[repoPath as keyof typeof repoToFolder];
      if (!folderPath) {
        vscode.window.showErrorMessage(`Unknown repository path: ${repoPath}`);
        return;
      }

      const fileUri = vscode.Uri.file(`${folderPath}${filePath}`);

      const editor = await vscode.window.showTextDocument(fileUri);
      if (!editor) {
        console.log('No active editor');
        return;
      }

      console.log(uri.fragment);
      if (!uri.fragment.startsWith(":~:text=")) {
        console.log('No text fragment');
        return;
      }

      const query = decodeURIComponent(uri.fragment.replace(":~:text=", ""));
      const text = editor.document.getText();
      const index = text.indexOf(query);

      if (index === -1) {
        console.log('Not found');
        return
      }
      const lines = text.slice(0, index).split('\n');
      const line = lines.length - 1;
      const char = lines[lines.length - 1].length;

      const startPos = new vscode.Position(line, char);
      const endPos = new vscode.Position(line, char + query.length);

      editor.selection = new vscode.Selection(startPos, endPos);
      editor.revealRange(new vscode.Range(startPos, endPos), vscode.TextEditorRevealType.InCenter);
    },
  });
}


export function deactivate() { }
