<script lang="ts">
	interface Props {
		title: string;
		date: string;
		content: string;
	}

	let { title, date, content }: Props = $props();

	function formatDate(dateStr: string): string {
		const [year, month, day] = dateStr.split('-');
		return `${day}.${month}.${year}`;
	}
</script>

<article
	class="w-[1166px] mx-auto"
	style="padding-left: 116px;"
	data-layer="article-content"
	data-testid="news-content"
>
	<p
		class="text-sm font-normal font-['Inter'] text-[#1c1c1c] mb-[27px]"
		data-layer="date"
	>
		{formatDate(date)}
	</p>

	<h1
		class="text-4xl font-normal font-['Zen_Antique'] leading-10 text-[#1c1c1c] mb-[123px]"
		data-layer="title"
	>
		{title}
	</h1>

	<div
		class="text-sm font-normal font-['Inter'] leading-5 text-[#1c1c1c] whitespace-pre-line"
		data-layer="body"
	>
		{content}
	</div>
</article>
