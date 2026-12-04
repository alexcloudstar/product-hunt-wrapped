import { LAUNCH_LOGO_CLASS, getLaunchInitial } from '@/lib/styles/story-styles';

type TLaunchLogoProps = {
  name: string;
};

const LaunchLogo = ({ name }: TLaunchLogoProps) => (
  <span aria-hidden='true' className={LAUNCH_LOGO_CLASS}>
    {getLaunchInitial(name)}
  </span>
);

export default LaunchLogo;
