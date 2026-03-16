<script lang="ts">
	

	interface Props {
		/** Primary CTA style (accent background) */
		primary?: boolean;
		/** Button size */
		size?: 'small' | 'medium' | 'large';
		/** Button label */
		label: string;
		/** Click handler */
		onclick?: () => void;
	}

	let { primary = false, size = 'medium', label, onclick }: Props = $props();

	const sizeClasses = {
		small: 'px-4 py-2 text-sm',
		medium: 'px-6 py-3 text-base',
		large: 'px-8 py-4 text-lg'
	};
</script>

<button
	type="button"
	class="font-medium tracking-tight rounded-[100px] transition-colors border-[1.6px] border-solid {primary
		? 'bg-accent text-white border-accent hover:bg-accent-hover'
		: 'bg-transparent text-primary border-primary hover:bg-secondary'} {sizeClasses[size]}"
	{onclick}
>
	{label}
</button>
