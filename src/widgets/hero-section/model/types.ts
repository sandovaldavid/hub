import type { Profile } from '@entities/profile/model/types';

export interface HeroMetadataItem {
	label: string;
	value: string;
}

export interface HeroCardProps {
	profile: Profile;
	metadata: HeroMetadataItem[];
}
