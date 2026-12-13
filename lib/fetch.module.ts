import { DynamicModule, Module, Provider } from '@nestjs/common';
import { FETCH_MODULE_OPTIONS } from './fetch.constants.js';
import { FetchService } from './fetch.service.js';
import type {
	FetchModuleAsyncOptions,
	FetchModuleOptions,
	FetchModuleOptionsFactory,
} from './fetch-module.interface.js';

@Module({
	providers: [
		FetchService,
		{
			provide: FETCH_MODULE_OPTIONS,
			useValue: {},
		},
	],
	exports: [FetchService],
})
export class FetchModule {
	static register(options: FetchModuleOptions = {}): DynamicModule {
		return {
			module: FetchModule,
			providers: [
				{
					provide: FETCH_MODULE_OPTIONS,
					useValue: options,
				},
			],
		};
	}

	static registerAsync(options: FetchModuleAsyncOptions): DynamicModule {
		return {
			module: FetchModule,
			imports: [...(options.imports ?? [])],
			providers: [
				...this.createAsyncProviders(options),
				...(options.extraProviders ?? []),
			],
		};
	}

	private static createAsyncProviders(
		options: FetchModuleAsyncOptions,
	): Provider[] {
		if (options.useClass === undefined) {
			return [this.createAsyncOptionsProvider(options)];
		}

		return [
			this.createAsyncOptionsProvider(options),
			{
				provide: options.useClass,
				useClass: options.useClass,
			},
		];
	}

	private static createAsyncOptionsProvider(
		options: FetchModuleAsyncOptions,
	): Provider {
		if (options.useFactory !== undefined) {
			return {
				provide: FETCH_MODULE_OPTIONS,
				useFactory: options.useFactory,
				inject: [...(options.inject ?? [])],
			};
		}

		return {
			provide: FETCH_MODULE_OPTIONS,
			useFactory: async (factory: FetchModuleOptionsFactory) => {
				return factory.createFetchOptions();
			},
			inject: [options.useExisting ?? options.useClass],
		};
	}
}
