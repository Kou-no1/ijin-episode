#!/usr/bin/env node
'use strict';

// Read-only preflight for the plan and handoff text. This does not approve media.
const fs = require('node:fs');
const path = require('node:path');

const REPO_ROOT = path.resolve(__dirname, '..');
const CREDIT = '🌱まなびたね/manabitane.jp';
const PROMPT_FILE = 'planning/muse-video-prompts-v1.md';

function validateVideoPlan(plan, options = {}) {
  const root = options.repoRoot || REPO_ROOT;
  const errors = [];
  const check = (condition, message) => { if (!condition) errors.push(message); };
  const isText = value => typeof value === 'string' && value.trim().length > 0;
  const list = value => Array.isArray(value) ? value : [];
  const unique = values => new Set(values).size === values.length;
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const relativePath = value => isText(value) && !path.isAbsolute(value) &&
    !value.includes('\\') && !value.split('/').includes('..');
  const https = value => {
    try { return new URL(value).protocol === 'https:'; } catch { return false; }
  };

  if (!plan || typeof plan !== 'object' || Array.isArray(plan)) {
    return { ok: false, errors: ['Plan must be an object.'] };
  }
  check(plan.schemaVersion === 1, 'schemaVersion must be 1.');
  check(plan.appId === 'ijin-episode', 'Use the existing ijin-episode app ID.');
  check(plan.master?.version === '2.8.1', 'Master version must be 2.8.1.');
  check(plan.master?.versionDate === '2026-12-11', 'Master version date is incorrect.');
  check(https(plan.master?.url), 'Master URL must be HTTPS.');
  check(plan.timezone === 'Asia/Tokyo', 'Plan dates use Asia/Tokyo.');

  const ledger = plan.ledger || {};
  check(https(ledger.url) && ledger.url.includes('tab=t.qingsimrk09g'), 'Use the Muse registry tab URL.');
  check(['not_registered', 'registered'].includes(ledger.status), 'Unknown registry status.');
  check(ledger.headingLevels?.project === 2 && ledger.headingLevels?.video === 3,
    'Registry heading levels must be project 2 / video 3.');
  if (ledger.status === 'not_registered') {
    check(ledger.registeredAt === null && ledger.readBackVerified === false && ledger.entryUrl === null,
      'Unregistered status cannot claim a completed registration or read-back.');
  } else if (ledger.status === 'registered') {
    check(isText(ledger.registeredAt) && ledger.readBackVerified === true && https(ledger.entryUrl),
      'Registered status requires a date, read-back confirmation and entry URL.');
  }

  const credit = plan.shared?.credit || {};
  check(credit.text === CREDIT && credit.position === 'bottom-right', 'Exact bottom-right credit is required.');
  check(credit.opacity === 0.6, 'Credit opacity must be 0.60.');
  check(credit.safeMarginRatio?.right === 0.03 && credit.safeMarginRatio?.bottom === 0.03 &&
    credit.safeMarginIsMinimum === true, 'Credit needs minimum 3% right and bottom margins.');
  check(credit.allFrames === true && credit.fixedPositionAndSize === true &&
    credit.postComposeIfNeeded === true && credit.includeInAllFinishedVariants === true &&
    credit.avoidCaptionAndSubjectOverlap === true, 'Credit coverage/composition contract is incomplete.');

  const voice = plan.shared?.narration || {};
  check(voice.defaultAudio === 'silent' && voice.provider === 'VOICEVOX' &&
    voice.speaker === '四国めたん' && voice.style === 'ノーマル', 'Only silent-first / VOICEVOX 四国めたん（ノーマル） is allowed.');
  check(voice.approvalRequired === true && voice.resolveSpeakerFromActualEngine === true,
    'Narration needs actual engine speaker resolution and approval.');
  check(voice.allowBrowserFallback === false && voice.allowMuseGeneratedSpeech === false &&
    voice.allowOtherSpeakers === false && voice.allowMuseMusicOrEffects === false,
    'Unexpected generated audio or voice fallback is enabled.');
  const composition = plan.shared?.compositionRules || {};
  for (const key of ['generatedTextAllowed', 'generatedQuantitativeDiagramsAllowed',
    'generatedExactWiringAllowed', 'unreviewedSceneOrPortraitInputsAllowed']) {
    check(composition[key] === false, `${key} must be false.`);
  }

  const sources = list(plan.sources);
  const sourceIds = sources.map(source => source.id);
  check(sources.length > 0 && unique(sourceIds), 'Source IDs must be present and unique.');
  for (const source of sources) {
    check(isText(source.id) && isText(source.publisher) && isText(source.title) && https(source.url),
      `Incomplete source identity: ${source.id}`);
    check(isText(source.checkedAt) && isText(source.accessMethod) && list(source.facts).length > 0 &&
      list(source.limits).length > 0, `Source facts/access/boundaries are missing: ${source.id}`);
    check(source.sourceImagesReused === false, `This text-only plan must not claim source-image reuse: ${source.id}`);
  }

  let expected = [];
  let prompt = '';
  try {
    const directory = path.join(root, 'assets/scenes');
    expected = fs.readdirSync(directory).filter(name => /^scene-pack-v\d{2}\.json$/.test(name))
      .sort().flatMap(name => JSON.parse(fs.readFileSync(path.join(directory, name), 'utf8')).entries
        .map(entry => ({ ...entry, sourcePlan: `assets/scenes/${name}` })));
    prompt = options.promptMarkdown === undefined ? fs.readFileSync(path.join(root, PROMPT_FILE), 'utf8') : options.promptMarkdown;
  } catch (error) {
    errors.push(`Cannot read scene plans or handoff: ${error.message}`);
  }
  const decisions = list(plan.sceneDecisions);
  const decisionIds = decisions.map(entry => entry.sceneId);
  check(unique(decisionIds), 'Each scene must have exactly one decision.');
  check(same([...decisionIds].sort(), expected.map(entry => entry.sceneId).sort()),
    'Scene decisions must cover the immutable scene-pack inventory exactly.');
  check(plan.scope?.sceneDecisionCount === decisions.length, 'Scene decision count is inconsistent.');
  for (const decision of decisions) {
    const source = expected.find(entry => entry.sceneId === decision.sceneId);
    if (source) {
      check(['episodeId', 'personId', 'sourcePlan'].every(key => decision[key] === source[key]) &&
        decision.sceneTitle === source.title, `Scene identity changed: ${decision.sceneId}`);
    }
    check(['adopt', 'not_adopted_now'].includes(decision.decision), `Unknown adoption decision: ${decision.sceneId}`);
    check(isText(decision.reason) && isText(decision.staticAlternative) &&
      decision.existingImageApprovalUnchanged === true, `Missing reason/static fallback or altered image approval: ${decision.sceneId}`);
    check(decision.decision === 'adopt' ? decision.priority === 'P1' && list(decision.videoIds).length === 1 :
      decision.priority === null && list(decision.videoIds).length === 0, `Invalid adoption mapping: ${decision.sceneId}`);
  }

  const videos = list(plan.videos);
  const ids = videos.map(video => video.id);
  check(videos.length === 2 && plan.scope?.adoptedVideoCount === 2, 'This handoff must contain exactly two P1 videos.');
  check(unique(ids) && ids.every(id => /^IJIN-VID-\d{3}$/.test(id)), 'Video IDs must be unique IJIN-VID IDs.');
  const adopted = decisions.filter(entry => entry.decision === 'adopt');
  check(same(adopted.flatMap(entry => list(entry.videoIds)).sort(), [...ids].sort()),
    'Adopted scene decisions and video IDs do not match.');
  const allFilenames = [];
  for (const video of videos) {
    const label = video.id;
    const decision = adopted.find(entry => list(entry.videoIds).includes(video.id));
    check(decision && ['sceneId', 'episodeId', 'personId'].every(key => decision[key] === video[key]),
      `Video/scene identity mismatch: ${label}`);
    check(video.priority === 'P1' && video.durationSeconds === 20, `Expected P1 / 20 seconds: ${label}`);
    for (const key of ['title', 'version', 'audience', 'learningGoal', 'adoptionReason',
      'intendedScreen', 'reconstructionBoundary', 'composition', 'narrationDraft']) {
      check(isText(video[key]), `Required prompt field ${key} is missing: ${label}`);
    }
    for (const key of ['sourceIds', 'exactPostproduction', 'negativeConstraints', 'acceptanceCriteria', 'unresolved']) {
      check(list(video[key]).length > 0, `Required list ${key} is missing: ${label}`);
    }
    check(list(video.sourceIds).every(id => sourceIds.includes(id)), `Unknown source reference: ${label}`);
    check(video.inputMode === 'text_and_factual_source_urls_only' && list(video.inputImages).length === 0,
      `Unreviewed image inputs are not allowed: ${label}`);
    check(video.modelTimeIsNotMeasuredTime === true, `Distinguish edited time from measured time: ${label}`);
    const target = video.target || {};
    check(target.aspectRatio === '16:9' && target.requestedNativeWidth === 3840 &&
      target.requestedNativeHeight === 2160 && target.requestedFps === 24 &&
      target.capabilityConfirmed === false && target.fallbackRequiresConfirmation === true &&
      target.upscaleMustNotBeCalledNative4K === true, `Unconfirmed target / native resolution contract changed: ${label}`);

    const shots = list(video.shots);
    let cursor = 0;
    check(shots.length > 0, `Missing shot sequence: ${label}`);
    for (const shot of shots) {
      check(Number.isFinite(shot.startSeconds) && Number.isFinite(shot.endSeconds) &&
        shot.startSeconds === cursor && shot.endSeconds > shot.startSeconds &&
        shot.endSeconds <= video.durationSeconds, `Shot overlap/gap/out-of-range: ${label}`);
      check(isText(shot.compositionAndCamera) && isText(shot.motionAndContinuity) &&
        isText(shot.postproduction), `Incomplete shot direction: ${label}`);
      cursor = shot.endSeconds;
    }
    check(cursor === video.durationSeconds, `Shots do not cover the full duration: ${label}`);
    if (video.id === 'IJIN-VID-002') {
      const events = video.qualitativeEvents || {};
      check(events.previewPrimaryState === 'off' && events.previewStartSeconds === 4 &&
        events.previewEndSeconds === events.primaryStartSeconds && events.primaryStartSeconds === 7 &&
        events.primaryStartSeconds === events.secondaryResponseStartSeconds &&
        events.secondaryResponseEndSeconds === 8 && events.sameFrameOnsetRequired === true &&
        events.displayDurationIsMeasured === false,
      'Faraday model must predict while off, start both displays at 7 seconds, and clear the response at 8 seconds.');
    }
    let captionEnd = 0;
    for (const caption of list(video.captions)) {
      check(isText(caption.text) && Number.isFinite(caption.startSeconds) && Number.isFinite(caption.endSeconds) &&
        caption.startSeconds >= captionEnd && caption.endSeconds > caption.startSeconds &&
        caption.endSeconds <= video.durationSeconds, `Invalid caption timing: ${label}`);
      captionEnd = caption.endSeconds;
    }
    check(list(video.captions).length > 0, `Missing subtitles: ${label}`);
    const deliverables = list(video.plannedDeliverables);
    for (const item of deliverables) {
      check(relativePath(item.filename) && path.basename(item.filename) === item.filename &&
        isText(item.role) && typeof item.required === 'boolean', `Invalid planned delivery name: ${label}`);
      allFilenames.push(item.filename);
    }
    for (const role of ['finished_master', 'web_mp4', 'poster', 'captions_ja', 'transcript_ja', 'qa_record']) {
      check(deliverables.some(item => item.role === role && item.required === true), `Missing delivery ${role}: ${label}`);
    }
    check(relativePath(video.plannedAssetDirectory), `Unsafe planned asset directory: ${label}`);

    const state = video.status || {};
    const enums = { prompt: ['prepared'], museRequest: ['not_requested', 'requested_confirmed'],
      delivery: ['not_received', 'received'], qa: ['not_run', 'needs_revision', 'passed'],
      implementation: ['not_started', 'implemented'], publication: ['not_published', 'verified_published'] };
    for (const [key, values] of Object.entries(enums)) check(values.includes(state[key]), `Unknown ${key} state: ${label}`);
    if (state.museRequest === 'not_requested') check(video.requestEvidence === null, `Unrequested video has request evidence: ${label}`);
    else check(video.requestEvidence !== null && video.requestEvidence !== undefined, `Requested state needs evidence: ${label}`);
    if (state.delivery === 'not_received') {
      check(Array.isArray(video.actualAssets) && video.actualAssets.length === 0 &&
        video.actualResolution === null && video.receivedAt === null, `Unreceived video claims actual files or dimensions: ${label}`);
      check(state.qa === 'not_run' && state.implementation === 'not_started' && state.publication === 'not_published',
        `Unreceived video cannot pass QA, implementation or publication: ${label}`);
      check(['historyScience', 'appearance', 'rights', 'narration'].every(key => video.approvals?.[key] === null),
        `Unreceived media cannot claim review approvals: ${label}`);
    } else {
      check(list(video.actualAssets).length > 0 && video.actualResolution !== null && isText(video.receivedAt),
        `Received video needs actual asset metadata: ${label}`);
    }
    if (state.qa === 'passed') check(['historyScience', 'appearance', 'rights'].every(key => video.approvals?.[key]),
      `Passed QA requires content, appearance and rights review records: ${label}`);
    if (state.implementation === 'implemented') check(state.qa === 'passed', `Implementation requires passed QA: ${label}`);
    if (state.publication === 'verified_published') check(state.implementation === 'implemented',
      `Publication verification requires implementation: ${label}`);

    const heading = `## ${video.promptHeading}`;
    const sections = prompt.split(/^## /m).slice(1);
    const matches = sections.filter(section => section.startsWith(`${video.promptHeading}\n`));
    check(video.promptFile === PROMPT_FILE && matches.length === 1 && prompt.includes(heading),
      `A unique full prompt heading is required: ${label}`);
    if (matches.length === 1) {
      const section = matches[0];
      for (const required of ['制作依頼の識別と目的', '秒ごとの構成', '禁止事項・負例',
        '字幕・ナレーション・音声', '全編クレジットの必須条件', '実納品名・形式', '受入基準',
        CREDIT, '60%', '3%以上', 'VOICEVOX:四国めたん（ノーマル）']) {
        check(section.includes(required), `Standalone prompt is missing ${required}: ${label}`);
      }
      for (const sourceId of list(video.sourceIds)) {
        const source = sources.find(item => item.id === sourceId);
        if (source) check(section.includes(source.url), `Source URL missing from standalone prompt: ${label} / ${sourceId}`);
      }
      for (const item of deliverables) check(section.includes(item.filename), `Delivery name missing from prompt: ${item.filename}`);
    }
  }
  check(unique(allFilenames), 'Planned delivery filenames must be unique.');
  check(plan.scope?.generationRequested === videos.some(video => video.status?.museRequest === 'requested_confirmed'),
    'Scope and confirmed request states disagree.');
  check(plan.scope?.mediaCreated === videos.some(video => video.status?.delivery === 'received'),
    'Scope and received media states disagree.');

  return { ok: errors.length === 0, errors, counts: { videos: videos.length,
    sceneDecisions: decisions.length, adoptedScenes: adopted.length, sources: sources.length,
    plannedDeliverables: allFilenames.length, receivedVideos: videos.filter(video => video.status?.delivery === 'received').length },
    registryStatus: ledger.status, mediaQA: 'not_performed_by_this_checker' };
}

if (require.main === module) {
  const args = process.argv.slice(2);
  if (args.some(arg => arg !== '--json')) {
    process.stderr.write('Usage: node scripts/check-video-plan.cjs [--json]\n');
    process.exitCode = 2;
  } else {
    try {
      const plan = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'data/video-plan.json'), 'utf8'));
      const result = validateVideoPlan(plan);
      if (args.includes('--json')) process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
      else if (result.ok) process.stdout.write(`PASS: ${result.counts.videos} P1 video prompts, ${result.counts.sceneDecisions} scene decisions, ${result.counts.sources} sources, ${result.counts.plannedDeliverables} planned files. Registry: ${result.registryStatus}. Received videos: ${result.counts.receivedVideos}. Actual media QA was not performed.\n`);
      else process.stderr.write(`Video plan failed:\n${result.errors.map(error => `- ${error}`).join('\n')}\n`);
      if (!result.ok) process.exitCode = 1;
    } catch (error) {
      process.stderr.write(`Video plan could not be checked: ${error.message}\n`);
      process.exitCode = 1;
    }
  }
}

module.exports = { validateVideoPlan };
