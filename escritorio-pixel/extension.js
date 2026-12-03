// Escritório em pixel art: lê .claude/agents/*.md (equipe) e docs/escritorio/status.json (quem faz o quê)
const vscode = require('vscode');
const fs = require('fs');
const path = require('path');

let panel;
function root() { return vscode.workspace.workspaceFolders?.[0]?.uri.fsPath; }
function readTeam(dir) {
  const d = path.join(dir, '.claude', 'agents');
  if (!fs.existsSync(d)) return [];
  return fs.readdirSync(d).filter(f => f.endsWith('.md')).map(f => {
    const s = fs.readFileSync(path.join(d, f), 'utf8');
    const desc = (s.match(/^description:\s*(.+)$/m) || [])[1] || '';
    return { id: f.replace(/\.md$/, ''), desc: desc.replace(/^["']|["']$/g, '') };
  });
}
function readStatus(dir) {
  try { return JSON.parse(fs.readFileSync(path.join(dir, 'docs', 'escritorio', 'status.json'), 'utf8')); } catch { return {}; }
}
function push() {
  const dir = root(); if (!panel || !dir) return;
  panel.webview.postMessage({ team: readTeam(dir), status: readStatus(dir) });
}
function open(ctx) {
  if (panel) { panel.reveal(); return; }
  panel = vscode.window.createWebviewPanel('escritorio', 'Escritório', vscode.ViewColumn.Beside, { enableScripts: true, retainContextWhenHidden: true });
  panel.webview.html = fs.readFileSync(path.join(ctx.extensionPath, 'media', 'office.html'), 'utf8');
  panel.webview.onDidReceiveMessage(m => {
    if (m.abrir && root()) vscode.window.showTextDocument(vscode.Uri.file(path.join(root(), '.claude', 'agents', m.abrir + '.md')));
    if (m.pronto) push();
  });
  panel.onDidDispose(() => { panel = undefined; });
}
function activate(ctx) {
  ctx.subscriptions.push(vscode.commands.registerCommand('escritorio.abrir', () => open(ctx)));
  const bar = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 100);
  bar.text = '$(organization) Escritório'; bar.command = 'escritorio.abrir'; bar.tooltip = 'Abrir o escritório do Oficina em Ordem'; bar.show();
  ctx.subscriptions.push(bar);
  for (const g of ['.claude/agents/*.md', 'docs/escritorio/status.json']) {
    const w = vscode.workspace.createFileSystemWatcher(new vscode.RelativePattern(root() || '', g));
    w.onDidChange(push); w.onDidCreate(push); w.onDidDelete(push); ctx.subscriptions.push(w);
  }
  if (root() && fs.existsSync(path.join(root(), '.claude', 'agents')) && vscode.workspace.getConfiguration('escritorio').get('abrirAoIniciar')) open(ctx);
}
module.exports = { activate, deactivate() {} };
