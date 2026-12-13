import { canSaveOfflineTool, isOfflineToolSaved, saveOfflineTool } from './offlineTool';

const appUrl = new URL(import.meta.env.BASE_URL, window.location.origin);
const editionUrl = new URL('constitution/english-2026-09-10.json', appUrl);

let editionRequest;

export function loadConstitution() {
  editionRequest ??= fetch(editionUrl).then((response) => {
    if (!response.ok) throw new Error('Could not load the Constitution.');
    return response.json();
  }).catch((error) => {
    editionRequest = undefined;
    throw error;
  });
  return editionRequest;
}

export const canSaveConstitution = canSaveOfflineTool;
export const isConstitutionSaved = () => isOfflineToolSaved('constitution', [editionUrl.href]);
export const saveConstitution = () => saveOfflineTool('constitution', [editionUrl.href]);
