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
		class="mb-[27px]"
		style="font-size: 14px; font-family: Inter; font-weight: 400; color: #1c1c1c; line-height: 16px;"
		data-layer="date"
	>
		{formatDate(date)}
	</p>

	<h1
		class="mb-[123px]"
		style="font-size: 36px; font-family: 'Zen Antique'; font-weight: 400; color: #1c1c1c; line-height: 40px;"
		data-layer="title"
	>
		{title}
	</h1>

	<div
		class="whitespace-pre-line"
		style="font-size: 14px; font-family: Inter; font-weight: 400; color: #1c1c1c; line-height: 20px;"
		data-layer="body"
	>
		{content}
	</div>
</article>
