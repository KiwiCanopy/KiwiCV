import { buildExportArtifacts } from '@/hooks/export/buildExportArtifacts';
import { type SyncParams, type SyncResult } from '@/hooks/sync/types';
import { GitHubService } from '@/services/github';
import { isPrivateBackupRepo } from '@/services/githubRepoAccess';
import {
  GITHUB_LAST_FULL_PUSH_HASH_KEY,
  GITHUB_LAST_HOSTING_HASH_KEY,
  GITHUB_LAST_SYNC_HASH_KEY,
  githubConnection,
} from '@/services/storage/githubStorage';
import { fullPushStamp } from '@/services/storage/syncHashes';
import { useSignatureStore } from '@/store/signature/useSignatureStore';
import { wrapBackupJson, writeCachedPostingUrl } from '@/utils/applicationMeta';
import { getCleanProjectName, getProjectFilename, normalizeHostingPath } from '@/utils/export';
import { generateThemedHTML } from '@/utils/html-generator';
import { stringifyResume } from '@/utils/passthrough';
import { getPublicBackupData, withoutJapaneseForm } from '@/utils/resume-export';

export const performGitHubSync = async (
  params: SyncParams,
  githubConfig: { repo: string },
): Promise<SyncResult> => {
  const { resume, variant, lang, t, currentHash, includeBackup } = params;
  const { repo } = githubConfig;

  try {
    const connection = githubConnection();
    if (!connection.pat || !repo) throw new Error(t('sync.error_github_creds'));

    const gh = new GitHubService(connection.pat);
    const [owner, repoName] = repo.split('/');

    // --- Redundant Sync Protection ---
    let alreadySynced = false;

    const langSuffix = lang ? ` (${lang})` : '';
    let commitMsg = `${t('sync.commit_prefix')} ${t('sync.commit_main')}${langSuffix}`;
    const backupFileName =
      variant === 'full' ? params.projectName || getProjectFilename(resume) : undefined;
    const cleanFolderName = backupFileName ? getCleanProjectName(backupFileName) : undefined;

    if (variant === 'full' && backupFileName) {
      const lastFullHash = localStorage.getItem(GITHUB_LAST_FULL_PUSH_HASH_KEY);
      if (lastFullHash === (await fullPushStamp(currentHash, backupFileName, params.postingUrl))) {
        alreadySynced = true;
      }
    } else if (variant === 'hosting') {
      const lastHostingHash = localStorage.getItem(GITHUB_LAST_HOSTING_HASH_KEY);
      if (lastHostingHash === currentHash) {
        alreadySynced = true;
      }
    } else {
      // standard or config (Backup button)
      const lastSyncHash = localStorage.getItem(GITHUB_LAST_SYNC_HASH_KEY);
      if (lastSyncHash === currentHash) {
        alreadySynced = true;
      }
    }

    if (alreadySynced) {
      return { service: 'github', success: true, alreadySynced: true };
    }

    // The full store goes only to a private repo nobody else can read: not an
    // Enterprise "internal" one, not one Pages publishes, and never one whose
    // visibility is unknown. Any other gets getPublicBackupData.
    const repoInfo = await gh.getRepo(owner, repoName).catch(() => null);
    const isPrivateRepo = isPrivateBackupRepo(repoInfo);
    const backupJson = isPrivateRepo
      ? stringifyResume(resume)
      : JSON.stringify(getPublicBackupData(resume), null, 2);

    if (variant === 'full' && backupFileName && cleanFolderName) {
      commitMsg = `${t('sync.commit_prefix')} ${t('sync.commit_config_at_export', {
        name: cleanFolderName,
      })}`;
      const filesToPush: { path: string; content: string }[] = [];

      // The deliverables are built once per run by the caller. Compiling here
      // would drive the single Typst worker a second time for the same export.
      const artifacts =
        params.artifacts ??
        (await buildExportArtifacts({
          resume,
          projectName: backupFileName,
          signature: useSignatureStore.getState().signature,
        }));
      // ⚠️ The one second compile: a repo anyone can read gets the PDF without the
      // cover letter, whose recipient is a third party (owner 2026-10-05), and
      // without the signature, which a public file would hand to anyone (#103).
      // Japanese form details such as the birth date stay out of PDF and HTML alike.
      const publicResume = withoutJapaneseForm(resume);
      const hasFormDetails = publicResume !== resume;
      // Without them the CV may count as empty, and the sample person would be published.
      const withPlaceholders = !hasFormDetails;
      const repoPdf =
        artifacts.pdf &&
        !isPrivateRepo &&
        (resume.coverLetter?.enabled || hasFormDetails || useSignatureStore.getState().signature)
          ? (
              await buildExportArtifacts({
                resume: {
                  ...publicResume,
                  coverLetter: { ...resume.coverLetter, enabled: false },
                },
                projectName: backupFileName,
                formats: { html: false },
                signature: null,
                withPlaceholders,
              })
            ).pdf
          : artifacts.pdf;

      // 1. Include PDF
      if (repoPdf) {
        // Convert PDF Blob to base64 for GitHub push
        const pdfBlob = repoPdf;
        const reader = new FileReader();
        const pdfBase64Promise = new Promise<string>((resolve) => {
          reader.onloadend = () => {
            const base64 = (reader.result as string).split(',')[1];
            resolve(base64);
          };
          reader.readAsDataURL(pdfBlob);
        });
        const pdfBase64 = await pdfBase64Promise;
        filesToPush.push({ path: `${cleanFolderName}.pdf`, content: pdfBase64 });
      }

      // 2. Include HTML
      if (artifacts.html) {
        const html =
          !isPrivateRepo && hasFormDetails
            ? await generateThemedHTML(publicResume, cleanFolderName, { withPlaceholders })
            : artifacts.html;
        filesToPush.push({ path: 'index.html', content: html });
      }

      // PUSH DELIVERABLES (PDF/HTML) to exports/{cleanFolderName}/
      await gh.pushExport(
        owner,
        repoName,
        cleanFolderName,
        filesToPush,
        `${t('sync.commit_prefix')} ${t('sync.commit_export')}${langSuffix} - ${cleanFolderName}`,
      );

      // 3. Include Project Snapshot JSON in backups/{lang}/ using the full backupFileName.
      // ⚠️ The posting link reveals where the user applies: private repos only (#54).
      const postingUrl = isPrivateRepo ? (params.postingUrl ?? null) : null;
      const snapshot = await gh.pushFile(
        owner,
        repoName,
        `backups/${lang}/${backupFileName}.json`,
        wrapBackupJson(backupJson, postingUrl),
        `${t('sync.commit_prefix')} ${t('sync.commit_export')}${langSuffix} - ${cleanFolderName} (Backup)`,
      );
      if (snapshot.content?.sha) writeCachedPostingUrl(snapshot.content.sha, postingUrl);

      const stamp = await fullPushStamp(currentHash, backupFileName, params.postingUrl);
      connection.writeHash(GITHUB_LAST_FULL_PUSH_HASH_KEY, stamp);
    } else if (variant === 'hosting') {
      // Reuse the run's HTML when there is one — publishing alongside the
      // repository destination must not render the document a second time. The
      // standalone Backup-button path still has none and renders its own.
      // A hosted page is public whatever the repo is now, so it never carries
      // the Japanese form details.
      const publicResume = withoutJapaneseForm(resume);
      const reusableHtml = publicResume === resume ? params.artifacts?.html : null;
      const html =
        reusableHtml ??
        (await generateThemedHTML(publicResume, getProjectFilename(resume), {
          withPlaceholders: publicResume === resume,
        }));
      const hostingPath = normalizeHostingPath(resume.meta.export.hostingPath);
      await gh.pushFile(
        owner,
        repoName,
        hostingPath,
        html,
        `${t('sync.commit_prefix')} ${t('sync.commit_hosting')}${langSuffix}`,
      );
      connection.writeHash(GITHUB_LAST_HOSTING_HASH_KEY, currentHash);
    } else if (variant === 'config') {
      commitMsg = `${t('sync.commit_prefix')} ${t('sync.commit_config')}${langSuffix}`;
    }

    // Sync the main backup JSON for standard or config variants, OR if explicitly requested
    // This keeps backups/{lang}/resume.json as the latest "General Backup"
    // We only update this master backup if the user clicked the Save button (mode === 'sync')
    if (includeBackup && params.mode === 'sync') {
      await gh.pushFile(
        owner,
        repoName,
        `backups/${lang}/resume.json`,
        backupJson,
        variant === 'hosting'
          ? `${t('sync.commit_prefix')} ${t('sync.commit_hosting_backup')}${langSuffix}`
          : commitMsg,
      );
      connection.writeHash(GITHUB_LAST_SYNC_HASH_KEY, currentHash);
    }

    return { service: 'github', success: true };
  } catch (err: unknown) {
    return { service: 'github', success: false, error: (err as Error).message };
  }
};
