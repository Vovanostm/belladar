<script lang="ts">
	import Phone from './icons/Phone.svelte';
</script>

<section class="py-20 px-5 max-w-[1440px] mx-auto">
	<div class="grid grid-cols-2 gap-20">
		<!-- Left column with contact info -->
		<div class="space-y-10">
			<h2 class="text-[#1c1c1c] text-[80px] font-normal tracking-[-1.6px] leading-none">
				Контакты
			</h2>

			<div class="space-y-5">
				<p class="text-[#d3d3d3] text-[32px] font-normal tracking-[-1.28px]">
					BELLEDAR
				</p>
				<p class="text-[#1c1c1c] text-base font-semibold tracking-[-0.48px] leading-[1.1]">
					Москва, Винницкая, дом 8, корпус 3
				</p>
				<p class="text-[#1c1c1c] text-base font-semibold tracking-[-0.48px] leading-[1.1]">
					С 11:00 до 20:00
				</p>
			</div>

			<div class="flex gap-5">
				<div class="flex gap-1.5 items-center py-2.5 rounded-[50px]">
					<Phone class="w-4 h-4 text-black" />
					<a href="tel:+79859239039" class="text-black text-base font-normal tracking-[-0.32px] hover:text-[#c78c55] transition-colors">
						8 (985) 923 90 39
					</a>
				</div>
				<div class="flex gap-1.5 items-center py-2.5 rounded-[50px]">
					<Phone class="w-4 h-4 text-black" />
					<a href="tel:+74959239039" class="text-black text-base font-normal tracking-[-0.32px] hover:text-[#c78c55] transition-colors">
						8 (495) 923 90 39
					</a>
				</div>
			</div>

			<a
				href="https://yandex.ru/maps"
				target="_blank"
				rel="noopener noreferrer"
				class="inline-block border-[1.6px] border-black text-black px-6 py-4 rounded-[100px] hover:bg-black hover:text-white transition-all font-medium text-base tracking-[-0.48px]"
			>
				Построить маршрут на Яндекс картах
			</a>
		</div>

		<!-- Right column with map -->
		<div class="relative h-[395px]">
			<img
				src="/images/contact-map.jpg"
				alt="Map location"
				class="w-full h-full object-cover rounded-lg"
			/>
		</div>
	</div>
</section>
