import { Inject, Injectable } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';
import { FETCH_MODULE_OPTIONS } from './fetch.constants.js';
import { FetchModule } from './fetch.module.js';
import type {
	FetchModuleOptions,
	FetchModuleOptionsFactory,
} from './fetch-module.interface.js';

@Injectable()
class OptionsFactory implements FetchModuleOptionsFactory {
	// Must be a method to satisfy FetchModuleOptionsFactory
	// eslint-disable-next-line @typescript-eslint/class-methods-use-this -- see above
	createFetchOptions(): FetchModuleOptions {
		return { keepalive: true };
	}
}

const INJECTION_TOKEN = Symbol('injected-token');

describe('FetchModule', () => {
	describe('register()', () => {
		it('should return empty object for no options', async () => {
			expect.assertions(1);

			const app = await Test.createTestingModule({
				imports: [FetchModule.register()],
			}).compile();

			expect(app.get(FETCH_MODULE_OPTIONS)).toStrictEqual({});
		});

		it('should return the specified options when set', async () => {
			expect.assertions(1);

			const app = await Test.createTestingModule({
				imports: [FetchModule.register({ keepalive: true })],
			}).compile();

			expect(app.get(FETCH_MODULE_OPTIONS)).toStrictEqual({
				keepalive: true,
			});
		});
	});

	describe('registerAsync()', () => {
		it('should resolve options from useFactory', async () => {
			expect.assertions(1);

			const app = await Test.createTestingModule({
				imports: [
					FetchModule.registerAsync({
						useFactory: () => ({ keepalive: true }),
					}),
				],
			}).compile();

			expect(app.get(FETCH_MODULE_OPTIONS)).toStrictEqual({
				keepalive: true,
			});
		});

		it('should resolve options if useFactory returns a Promise', async () => {
			expect.assertions(1);

			const app = await Test.createTestingModule({
				imports: [
					FetchModule.registerAsync({
						useFactory: async () => Promise.resolve({ keepalive: true }),
					}),
				],
			}).compile();

			expect(app.get(FETCH_MODULE_OPTIONS)).toStrictEqual({
				keepalive: true,
			});
		});

		it('should pass injection tokens to useFactory', async () => {
			expect.assertions(1);

			const app = await Test.createTestingModule({
				imports: [
					FetchModule.registerAsync({
						useFactory: (injectedValue) => ({
							keepalive: Boolean(injectedValue),
						}),
						inject: [INJECTION_TOKEN],
						extraProviders: [{ provide: INJECTION_TOKEN, useValue: true }],
					}),
				],
			}).compile();

			expect(app.get(FETCH_MODULE_OPTIONS)).toStrictEqual({
				keepalive: true,
			});
		});

		it('should resolve options with useClass', async () => {
			expect.assertions(1);

			const app = await Test.createTestingModule({
				imports: [FetchModule.registerAsync({ useClass: OptionsFactory })],
			}).compile();

			expect(app.get(FETCH_MODULE_OPTIONS)).toStrictEqual({
				keepalive: true,
			});
		});

		it('should resolve options with useExisting', async () => {
			expect.assertions(1);

			const app = await Test.createTestingModule({
				imports: [
					FetchModule.registerAsync({
						useExisting: OptionsFactory,
						extraProviders: [OptionsFactory],
					}),
				],
			}).compile();

			expect(app.get(FETCH_MODULE_OPTIONS)).toStrictEqual({
				keepalive: true,
			});
		});

		it('should register extra providers', async () => {
			expect.assertions(1);

			const app = await Test.createTestingModule({
				imports: [
					FetchModule.registerAsync({
						useFactory: () => ({}),
						extraProviders: [{ provide: INJECTION_TOKEN, useValue: 'extra' }],
					}),
				],
			}).compile();

			expect(app.get(INJECTION_TOKEN)).toBe('extra');
		});

		it('should re-export imported modules', async () => {
			expect.assertions(1);

			@Injectable()
			class Foo {}

			@Injectable()
			class FooProvider {
				constructor(@Inject(Foo) public readonly marker: Foo) {}
			}

			const { Module } = await import('@nestjs/common');

			@Module({
				providers: [Foo],
				exports: [Foo],
			})
			class MarkerModule {}

			const app = await Test.createTestingModule({
				imports: [
					FetchModule.registerAsync({
						imports: [MarkerModule],
						useFactory: () => ({}),
						extraProviders: [FooProvider],
					}),
				],
			}).compile();

			expect(app.get(FooProvider).marker).toBeInstanceOf(Foo);
		});
	});
});
