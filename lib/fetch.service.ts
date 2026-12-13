import { Inject, Injectable } from '@nestjs/common';
import { FETCH_MODULE_OPTIONS } from './fetch.constants.js';
import { FetchModuleOptions } from './fetch-module.interface.js';

@Injectable()
export class FetchService {
	constructor(
		@Inject(FETCH_MODULE_OPTIONS)
		private readonly defaults: FetchModuleOptions = {},
	) {}

	// We want an instance method here so we can stub in tests
	// eslint-disable-next-line @typescript-eslint/class-methods-use-this -- see above
	async request(request: Request): Promise<Response> {
		return fetch(request);
	}

	private createRequest(
		url: URL | string,
		options: FetchModuleOptions,
	): Request {
		const { baseUrl, ...init } = { ...this.defaults, ...options };
		return new Request(new URL(url, baseUrl), init);
	}

	async get(
		url: URL | string,
		options: FetchModuleOptions = {},
	): Promise<Response> {
		const request = this.createRequest(url, { ...options, method: 'GET' });
		return this.request(request);
	}

	async head(
		url: URL | string,
		options: FetchModuleOptions = {},
	): Promise<Response> {
		const request = this.createRequest(url, { ...options, method: 'HEAD' });
		return this.request(request);
	}

	async delete(
		url: URL | string,
		options: FetchModuleOptions = {},
	): Promise<Response> {
		const request = this.createRequest(url, { ...options, method: 'DELETE' });
		return this.request(request);
	}

	async patch(
		url: URL | string,
		options: FetchModuleOptions = {},
	): Promise<Response> {
		const request = this.createRequest(url, { ...options, method: 'PATCH' });
		return this.request(request);
	}

	async put(
		url: URL | string,
		options: FetchModuleOptions = {},
	): Promise<Response> {
		const request = this.createRequest(url, { ...options, method: 'PUT' });
		return this.request(request);
	}

	async post(
		url: URL | string,
		options: FetchModuleOptions = {},
	): Promise<Response> {
		const request = this.createRequest(url, { ...options, method: 'POST' });
		return this.request(request);
	}
}
