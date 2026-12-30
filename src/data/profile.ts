import { existsSync } from 'node:fs';

const cvFile = 'Ratthabhumi_Peansukmanee_CV.pdf';

export const profile = {
  name: 'Ratthabhumi Peansukmanee',
  nameThai: 'รัฐภูมิ เพียรสุขมณี',
  github: 'https://github.com/Ratthabhumi',
  linkedin: 'https://www.linkedin.com/in/ratthabhumi-peansukmanee/',
  fastwork: 'https://fastwork.com/user/hiamew',
  /** The CV links disappear if public/ has no CV, so the site never links to a missing file. */
  cv: existsSync(`public/${cvFile}`) ? cvFile : null,
};

/** Prefix an internal path with the configured base, e.g. url('projects/'). */
export const url = (path = '') => `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${path}`;
