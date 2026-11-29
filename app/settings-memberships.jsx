import ComingSoonCard from "../components/settings/ComingSoonCard";
import SettingsSubScreen from "../components/settings/SettingsSubScreen";

export default function SettingsMembershipsScreen() {
  return (
    <SettingsSubScreen
      title="My Memberships"
      subtitle="Manage your subscription and active plans"
    >
      <ComingSoonCard
        iconName="card-account-details-outline"
        title="Memberships Coming Soon"
        description="Your O-Level plans, perks, and subscription details will be available here soon."
      />
    </SettingsSubScreen>
  );
}

