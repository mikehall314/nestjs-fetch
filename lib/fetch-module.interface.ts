import type {
	InjectionToken,
	ModuleMetadata,
	OptionalFactoryDependency,
	Provider,
	Type,
} from '@nestjs/common';

export type FetchModuleOptions = RequestInit & {
	baseUrl?: URL | string;
};

export type FetchModuleOptionsFactory = {
	createFetchOptions: () => Promise<FetchModuleOptions> | FetchModuleOptions;
};

type FetchModuleAsyncOptionsBase = Pick<ModuleMetadata, 'imports'> & {
	inject?: Array<InjectionToken | OptionalFactoryDependency>;
	extraProviders?: Provider[];
};

export type FetchModuleAsyncOptions = FetchModuleAsyncOptionsBase &
	(
		| {
				useExisting: Type<FetchModuleOptionsFactory>;
				useClass?: never;
				useFactory?: never;
		  }
		| {
				useClass: Type<FetchModuleOptionsFactory>;
				useExisting?: never;
				useFactory?: never;
		  }
		| {
				useFactory: (
					...args: unknown[]
				) => Promise<FetchModuleOptions> | FetchModuleOptions;
				useExisting?: never;
				useClass?: never;
		  }
	);
