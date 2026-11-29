import ComingSoonCard from "../components/settings/ComingSoonCard";
import SettingsSubScreen from "../components/settings/SettingsSubScreen";

export default function SettingsAppearanceScreen() {
  return (
    <SettingsSubScreen
      title="Appearance"
      subtitle="Customize theme and visual preferences"
    >
      <ComingSoonCard
        iconName="palette-outline"
        title="Appearance Coming Soon"
        description="Theme customization and display preferences will be available here soon."
      />
    </SettingsSubScreen>
  );
}

