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
	class="w-[1166px] relative"
	style="margin-left: 136px; margin-top: 70px;"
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
		class="text-[36px] font-normal font-['Zen_Antique'] leading-[40px] text-[#1c1c1c] mb-[123px]"
		data-layer="title"
	>
		{title}
	</h1>

	<div
		class="text-[14px] font-normal font-['Inter'] leading-[20px] text-[#1c1c1c] whitespace-pre-line"
		data-layer="body"
	>
		{content}
	</div>
</article>
