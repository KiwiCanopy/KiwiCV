// @vitest-environment jsdom
import { buildExportArtifacts } from '@/hooks/export/buildExportArtifacts';
import { performGitHubSync } from '@/hooks/sync/githubSync';
import { type SyncParams } from '@/hooks/sync/types';
import { resetGitHubSyncHashes, saveGitHubCreds } from '@/services/storage/githubStorage';
import { useSignatureStore } from '@/store/signature/useSignatureStore';
import { buildJapaneseResume } from '@/test/japaneseResume';
import { createDefaultJapaneseForm } from '@/types/resume';
import { generateThemedHTML } from '@/utils/html-generator';
import { beforeEach, describe, expect, it, vi } from 'vitest';

/** A page or PDF anyone can read never carries a birth date, gender or second address. */
const github = vi.hoisted(() => ({
  getRepo: vi.fn(async (..._args: unknown[]): Promise<Record<string, unknown>> => ({
    private: true,
  })),
  pushFile: vi.fn(async (..._args: unknown[]) => ({ content: { sha: 'blob-sha' } })),
  pushExport: vi.fn(async (..._args: unknown[]) => ({})),
}));
vi.mock('@/services/github', () => ({
  GitHubService: vi.fn(function GitHubService() {
    return github;
  }),
}));
vi.mock('@/hooks/export/buildExportArtifacts', () => ({
  buildExportArtifacts: vi.fn(async () => ({ pdf: new Blob(['public']) })),
}));
vi.mock('@/utils/html-generator', () => ({
  generateThemedHTML: vi.fn(async () => '<p>public</p>'),
}));

const params = (variant: SyncParams['variant'], themeId = 'rirekisho'): SyncParams => ({
  resume: buildJapaneseResume(themeId),
  variant,
  mode: 'sync',
  lang: 'ja',
  t: (key) => key,
  currentHash: 'a'.repeat(64),
  includeBackup: false,
  projectName: 'CV',
  artifacts: {
    folderName: 'CV',
    backupFileName: 'CV',
    json: '{}',
    html: '<p>full</p>',
    pdf: new Blob(['full']),
  },
  postingUrl: null,
});

const blankForm = expect.objectContaining({ japaneseForm: createDefaultJapaneseForm() });
const NO_SAMPLE = { withPlaceholders: false };
const pushedHtml = () => {
  const files = github.pushExport.mock.calls[0][3] as { path: string; content: string }[];
  return files.find(({ path }) => path === 'index.html')?.content;
};

describe('Japanese form details in a GitHub export', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    saveGitHubCreds('pat', 'me/cv', true);
    resetGitHubSyncHashes();
    useSignatureStore.setState({ signature: null });
  });

  it.each([
    ['public', { private: false }],
    ['Pages-published', { private: true, has_pages: true }],
  ])('a %s repo gets a PDF and a page without them', async (_kind, repo) => {
    github.getRepo.mockResolvedValueOnce(repo);
    await performGitHubSync(params('full'), { repo: 'me/cv' });
    expect(vi.mocked(buildExportArtifacts)).toHaveBeenCalledWith(
      expect.objectContaining({ resume: blankForm, withPlaceholders: false }),
    );
    expect(vi.mocked(generateThemedHTML)).toHaveBeenCalledWith(blankForm, 'CV', NO_SAMPLE);
    expect(pushedHtml()).toBe('<p>public</p>');
  });

  it('a private repo keeps the files the export built', async () => {
    await performGitHubSync(params('full'), { repo: 'me/cv' });
    expect(vi.mocked(buildExportArtifacts)).not.toHaveBeenCalled();
    expect(pushedHtml()).toBe('<p>full</p>');
  });

  it('a hosted page leaves them out even while the repo is private', async () => {
    await performGitHubSync(params('hosting'), { repo: 'me/cv' });
    expect(vi.mocked(generateThemedHTML)).toHaveBeenCalledWith(
      blankForm,
      expect.any(String),
      NO_SAMPLE,
    );
    expect(github.pushFile.mock.calls[0][3]).toBe('<p>public</p>');
  });

  it('a template that prints none of them reuses the built files', async () => {
    github.getRepo.mockResolvedValueOnce({ private: false });
    await performGitHubSync(params('full', 'lunar'), { repo: 'me/cv' });
    expect(vi.mocked(buildExportArtifacts)).not.toHaveBeenCalled();
    expect(pushedHtml()).toBe('<p>full</p>');
  });
});
