import love from 'eslint-config-love';
import vitest from '@vitest/eslint-plugin';

export default [
	{
		...love,
		files: ['**/*.ts'],
	},
	{
		files: ['**/*.ts'],
		rules: {
			// Directives from JSLint which didn't make it into love
			curly: ['error', 'all'],
			'arrow-body-style': 'off',
			'implicit-arrow-linebreak': ['error', 'beside'],
			'no-bitwise': 'error',
			radix: 'error',
			'no-continue': 'error',

			// Enforce consistent use of `return await` in async functions
			// for error handling correctness
			'@typescript-eslint/return-await': [
				'error',
				'error-handling-correctness-only',
			],

			// This rule I think is just flat wrong. `=== false` is was more
			// explicit than`!`, which is easy to miss especially before a
			// function call
			'@typescript-eslint/no-unnecessary-boolean-literal-compare': 'off',

			// This rule is known to be buggy in enforceForRenamedProperties
			// mode, falsely flagging destructured patterns as needing to be
			// destructured.
			'@typescript-eslint/prefer-destructuring': [
				'error',
				{ array: true, object: true },
				{
					enforceForRenamedProperties: false,
					enforceForDeclarationWithTypeAnnotation: false,
				},
			],

			// `interface` has this weird behaviour of silently merging types
			// when there is a name collision. `type` does not merge and will
			// instead error.
			'@typescript-eslint/consistent-type-definitions': ['error', 'type'],
		},
	},
	{
		files: ['**/*.spec.ts', '**/*.test.ts'],
		...vitest.configs.recommended,
		rules: {
			...vitest.configs.recommended.rules,
			'@typescript-eslint/init-declarations': 'off',
			'@typescript-eslint/no-magic-numbers': 'off',
		},
	},
	{
		ignores: ['.github', 'dist', 'node_modules'],
	},
];
