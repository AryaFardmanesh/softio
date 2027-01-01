import silentEcho from './utils/silentecho';
import formatMessage from './utils/formatmsg';
import {
	fonts,
	resetFonts,
	FontStyleName,
	textColors,
	TextColorName,
	backgroundColors,
	BackgroundColorName,
} from './var/ansi';

interface IStyled {
	fontStyle?: FontStyleName;
	foreground?: TextColorName;
	background?: BackgroundColorName;
}

export default class Out {
	constructor(
		private readonly stdout: NodeJS.WriteStream,
		private readonly stderr: NodeJS.WriteStream
	) {}

	print(...data: unknown[]): void {
		this.stdout.write(silentEcho(...data));
	}

	println(...data: unknown[]): void {
		this.stdout.write(silentEcho(...data) + '\n');
	}

	printf(fmt: string, ...args: unknown[]): void {
		this.stdout.write(formatMessage(fmt, args));
	}

	error(...data: unknown[]): void {
		this.stderr.write(silentEcho(...data));
	}

	styled<T extends (...a: never[]) => unknown>(fn: T, style: IStyled = {}): T {
		let rawStyle = '';
		let restore = '';

		if (style.fontStyle) {
			rawStyle += fonts[style.fontStyle];
			restore += resetFonts[style.fontStyle];
		}

		if (style.foreground) {
			rawStyle += textColors[style.foreground];
			restore += textColors.default;
		}

		if (style.background) {
			rawStyle += backgroundColors[style.background];
			restore += backgroundColors.default;
		}

		return ((...data: Parameters<T>) => {
			this.stdout.write(rawStyle);

			try {
				const result = fn(...data);

				if (result instanceof Promise) {
					return result.finally(() => {
						this.stdout.write(restore);
					});
				}

				this.stdout.write(restore);
				return result;
			} catch (error) {
				this.stdout.write(restore);
				throw error;
			}
		}) as T;
	}
}
