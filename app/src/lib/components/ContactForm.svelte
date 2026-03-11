<script lang="ts">
	let formData = $state({
		serviceType: '',
		name: '',
		phone: '',
		email: '',
		message: ''
	});

	function handleSubmit(e: Event) {
		e.preventDefault();
		console.log('Form submitted:', formData);
	}
</script>

<section class="py-20 px-5 max-w-[1440px] mx-auto bg-[#f5f5f5]">
	<div class="max-w-[1400px] mx-auto">
		<h2 class="text-[#1c1c1c] text-[80px] font-normal tracking-[-1.6px] leading-none mb-12">
			Форма для связи
		</h2>

		<form onsubmit={handleSubmit} class="space-y-6">
			<div class="grid grid-cols-5 gap-5">
				<!-- Service Type Dropdown -->
				<div class="relative">
					<select
						bind:value={formData.serviceType}
						class="w-full h-[59px] px-4 bg-white border border-gray-300 rounded-lg text-[#1c1c1c] text-base font-normal tracking-[-0.48px] appearance-none cursor-pointer"
						required
					>
						<option value="" disabled>Тип услуги</option>
						<option value="design">Дизайн интерьера</option>
						<option value="furniture">Мебель на заказ</option>
						<option value="decor">Декор</option>
						<option value="consultation">Консультация</option>
					</select>
					<svg class="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 pointer-events-none" viewBox="0 0 20 20" fill="currentColor">
						<path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd" />
					</svg>
				</div>

				<!-- Name -->
				<input
					type="text"
					bind:value={formData.name}
					placeholder="Name"
					class="w-full h-[59px] px-4 bg-white border border-gray-300 rounded-lg text-[#1c1c1c] text-base font-normal tracking-[-0.48px] placeholder:text-gray-400"
					required
				/>

				<!-- Phone -->
				<input
					type="tel"
					bind:value={formData.phone}
					placeholder="Phone"
					class="w-full h-[59px] px-4 bg-white border border-gray-300 rounded-lg text-[#1c1c1c] text-base font-normal tracking-[-0.48px] placeholder:text-gray-400"
					required
				/>

				<!-- Email -->
				<input
					type="email"
					bind:value={formData.email}
					placeholder="E-mail"
					class="w-full h-[59px] px-4 bg-white border border-gray-300 rounded-lg text-[#1c1c1c] text-base font-normal tracking-[-0.48px] placeholder:text-gray-400"
					required
				/>

				<!-- Message -->
				<input
					type="text"
					bind:value={formData.message}
					placeholder="Message"
					class="w-full h-[59px] px-4 bg-white border border-gray-300 rounded-lg text-[#1c1c1c] text-base font-normal tracking-[-0.48px] placeholder:text-gray-400"
				/>
			</div>

			<!-- Submit Button -->
			<div class="flex justify-end">
				<button
					type="submit"
					class="px-8 py-4 bg-[#c78c55] text-white rounded-lg hover:bg-[#b8845a] transition-colors font-medium text-base tracking-[-0.48px]"
				>
					Send
				</button>
			</div>
		</form>
	</div>
</section>
