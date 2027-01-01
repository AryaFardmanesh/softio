import Out from './output';
import { version } from './var/version';
import { stderr, stdout } from 'node:process';

const out = new Out(stdout, stderr);

export {
	version,
	Out,
	out
};

const softio = {
	version,
	Out,
	out
};

export default softio;
