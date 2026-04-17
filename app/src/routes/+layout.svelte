<script lang="ts">
	import { setContext } from 'svelte';
	import '@fontsource/inter/400.css';
	import '@fontsource/onest/400.css';
	import '@fontsource/zen-antique/400.css';
	import '../app.css';
	import CopyNotice from '$lib/components/CopyNotice.svelte';
	import { COPY_NOTICE, type CopyNoticeFn } from '$lib/copy-notice-context';

	let noticeOpen = $state(false);
	let noticeMessage = $state('');
	let noticeTimer: ReturnType<typeof setTimeout> | null = null;

	const showCopyNotice: CopyNoticeFn = (message: string) => {
		noticeMessage = message;
		noticeOpen = true;
		if (noticeTimer) clearTimeout(noticeTimer);
		noticeTimer = setTimeout(() => {
			noticeOpen = false;
		}, 2800);
	};

	setContext(COPY_NOTICE, showCopyNotice);
</script>

<CopyNotice open={noticeOpen} message={noticeMessage} />
<slot />
